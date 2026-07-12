"use client";

import {
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  Clock3,
  Coffee,
  ConciergeBell,
  DoorOpen,
  Headphones,
  Hotel,
  MapPin,
  MessageCircle,
  Moon,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wifi,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

type Mode = "guest" | "staff";
type RequestStatus = "New" | "In progress" | "Resolved";

const requests = [
  { id: 1, room: "408", guest: "Sofia M.", title: "Extra towels, please", category: "Housekeeping", time: "2 min", status: "New" as RequestStatus, priority: "High" },
  { id: 2, room: "215", guest: "Noah W.", title: "Late checkout availability", category: "Front desk", time: "7 min", status: "In progress" as RequestStatus, priority: "Normal" },
  { id: 3, room: "302", guest: "Mia K.", title: "Air conditioner is noisy", category: "Maintenance", time: "12 min", status: "New" as RequestStatus, priority: "High" },
  { id: 4, room: "119", guest: "Daniel R.", title: "Restaurant recommendation", category: "Concierge", time: "18 min", status: "Resolved" as RequestStatus, priority: "Normal" },
];

const services = [
  { label: "Room service", icon: Coffee, color: "mint" },
  { label: "Housekeeping", icon: Sparkles, color: "sun" },
  { label: "Maintenance", icon: Wrench, color: "blue" },
  { label: "Local guide", icon: MapPin, color: "rose" },
];

function Logo() {
  return (
    <a className="brand" href="#top" aria-label="Loomstay home">
      <span className="brand-mark"><Hotel size={19} strokeWidth={2.4} /></span>
      <span>Loomstay</span>
    </a>
  );
}

function ModeToggle({ mode, setMode }: { mode: Mode; setMode: (mode: Mode) => void }) {
  return (
    <div className="mode-toggle" role="group" aria-label="Choose prototype view">
      <button className={mode === "guest" ? "active" : ""} onClick={() => setMode("guest")}>
        <DoorOpen size={15} /> Guest view
      </button>
      <button className={mode === "staff" ? "active" : ""} onClick={() => setMode("staff")}>
        <Headphones size={15} /> Staff view
      </button>
    </div>
  );
}

function GuestPhone({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] = useState("Housekeeping");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("Could I please get two extra towels?");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setSent(true);
  }

  return (
    <div className={`phone ${compact ? "compact" : ""}`}>
      <div className="phone-top"><span>9:41</span><span className="island" /><span>● ◒</span></div>
      <div className="phone-screen">
        <header className="guest-header">
          <div>
            <small>THE HARBOUR HOUSE</small>
            <h3>Good evening, Sofia</h3>
            <p>Room 408 · Checking out Sunday</p>
          </div>
          <button aria-label="Notifications"><Bell size={18} /></button>
        </header>
        {!sent ? (
          <>
            <div className="weather-card">
              <div><Moon size={22} /><span><b>19°</b><small>Sydney</small></span></div>
              <span>Make yourself at home.</span>
            </div>
            <p className="phone-label">How can we help?</p>
            <div className="service-grid">
              {services.map(({ label, icon: Icon, color }) => (
                <button key={label} className={selected === label ? "selected" : ""} onClick={() => { setSelected(label); setMessage(label === "Housekeeping" ? "Could I please get two extra towels?" : `I need some help with ${label.toLowerCase()}.`); }}>
                  <span className={`service-icon ${color}`}><Icon size={17} /></span>
                  {label}<ChevronRight size={13} />
                </button>
              ))}
            </div>
            <form className="message-box" onSubmit={submit}>
              <label htmlFor={`message-${compact}`}>{selected} request</label>
              <textarea id={`message-${compact}`} value={message} onChange={(e) => setMessage(e.target.value)} />
              <button type="submit">Send request <ArrowRight size={15} /></button>
            </form>
          </>
        ) : (
          <div className="sent-state">
            <div className="success-icon"><Check size={25} /></div>
            <h4>We’ve got it</h4>
            <p>Your {selected.toLowerCase()} request has been sent to the right team.</p>
            <div className="status-line"><span /><div><b>Request received</b><small>Just now · Usually replies in 3 min</small></div></div>
            <div className="chat-bubble">{message}</div>
            <button onClick={() => setSent(false)}>Send another request</button>
          </div>
        )}
      </div>
      <div className="home-indicator" />
    </div>
  );
}

function StaffDashboard({ hero = false }: { hero?: boolean }) {
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(1);
  const [statuses, setStatuses] = useState<Record<number, RequestStatus>>(() => Object.fromEntries(requests.map((r) => [r.id, r.status])));
  const [assigned, setAssigned] = useState(false);
  const visible = filter === "All" ? requests : requests.filter((r) => statuses[r.id] === filter);
  const selected = requests.find((r) => r.id === selectedId) ?? requests[0];
  const currentStatus = statuses[selected.id];

  function advance() {
    setStatuses((old) => ({ ...old, [selected.id]: currentStatus === "New" ? "In progress" : "Resolved" }));
    setAssigned(true);
  }

  return (
    <div className={`dashboard-shell ${hero ? "hero-dashboard" : ""}`}>
      <aside className="side-nav">
        <Logo />
        <div className="property-pill"><span>HH</span><div><b>Harbour House</b><small>42 rooms</small></div></div>
        <nav aria-label="Staff dashboard navigation">
          <button className="active"><MessageCircle size={17} /><span>Requests</span><em>3</em></button>
          <button><Users size={17} /><span>Stays</span></button>
          <button><ConciergeBell size={17} /><span>Hotel guide</span></button>
          <button><Star size={17} /><span>Feedback</span></button>
        </nav>
        <div className="agent"><span>AS</span><div><b>Alex Smith</b><small>Front desk</small></div></div>
      </aside>
      <section className="request-list">
        <div className="dash-heading"><div><small>FRIDAY, 11 JULY</small><h3>Guest requests</h3></div><button aria-label="Close dashboard"><X size={16} /></button></div>
        <div className="stats-row"><span><b>{requests.filter(r => statuses[r.id] === "New").length}</b> New</span><span><b>3m</b> Avg. reply</span><span><b>94%</b> Today</span></div>
        <div className="filters">
          {["All", "New", "In progress"].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
        <div className="tickets">
          {visible.map((item) => (
            <button className={selected.id === item.id ? "ticket active" : "ticket"} key={item.id} onClick={() => setSelectedId(item.id)}>
              <span className="room">{item.room}</span>
              <span className="ticket-copy"><b>{item.title}</b><small>{item.guest} · {item.category}</small></span>
              <span className="ticket-meta"><small>{item.time}</small><i className={statuses[item.id].toLowerCase().replace(" ", "-")}>{statuses[item.id]}</i></span>
            </button>
          ))}
        </div>
      </section>
      <section className="request-detail">
        <div className="detail-top"><span className="avatar">SM</span><div><b>{selected.guest}</b><small>Room {selected.room} · In house</small></div><button aria-label="More options">•••</button></div>
        <div className="request-title"><span className={selected.priority === "High" ? "priority high" : "priority"}>{selected.priority}</span><h3>{selected.title}</h3><p>{selected.category} · Received {selected.time} ago</p></div>
        <div className="conversation">
          <div className="system-note"><Clock3 size={13} /> Request created from guest portal</div>
          <div className="guest-message">Hi, could I please get two extra bath towels when you have a moment?<small>9:37 PM</small></div>
          {assigned && <div className="staff-message">Of course — housekeeping is on the way. They should be there within 10 minutes.<small>9:39 PM · Alex</small></div>}
        </div>
        <div className="response-box">
          <input aria-label="Reply to guest" placeholder="Reply to Sofia…" />
          <div><span>Private note</span><button onClick={advance}>{currentStatus === "New" ? "Assign to me" : currentStatus === "In progress" ? "Resolve request" : "Resolved"} <ArrowRight size={14} /></button></div>
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("guest");
  const [notice, setNotice] = useState(false);
  const metrics = useMemo(() => mode === "guest" ? ["No app download", "One scan to start", "Available 24/7"] : ["One shared inbox", "Clear ownership", "Faster resolution"], [mode]);

  return (
    <main id="top">
      <nav className="top-nav">
        <Logo />
        <div className="nav-links"><a href="#experience">Experience</a><a href="#benefits">Why Loomstay</a><a href="#experience">Live prototype</a></div>
        <button className="nav-cta" onClick={() => document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" })}>Explore the demo <ArrowRight size={15} /></button>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /><Sparkles size={14} /> The digital front desk for independent hotels</div>
          <h1>Every guest request,<br /><em>beautifully handled.</em></h1>
          <p>Loomstay gives guests one effortless place to message, discover and request—while your team manages every stay from a calm, shared workspace.</p>
          <div className="hero-actions">
            <button className="primary" onClick={() => document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" })}>Try the interactive demo <ArrowRight size={17} /></button>
            <button className="secondary" onClick={() => setNotice(true)}><QrCode size={17} /> Scan-free preview</button>
          </div>
          <div className="proof"><span className="proof-avatars"><i>HH</i><i>PB</i><i>SK</i></span><span><b>Built for independent stays</b><small>Boutique hotels · Motels · Serviced apartments</small></span></div>
        </div>
        <div className="hero-stage">
          <div className="stage-glow" />
          <div className="stage-label"><span>LIVE EXPERIENCE</span><ModeToggle mode={mode} setMode={setMode} /></div>
          {mode === "guest" ? <GuestPhone compact /> : <StaffDashboard hero />}
          <div className="floating-card reply"><span><MessageCircle size={16} /></span><div><b>Reply time</b><strong>2m 48s</strong></div></div>
          <div className="floating-card handled"><Check size={15} /><span>Request handled</span></div>
        </div>
        <div className="metrics-strip">{metrics.map((metric, i) => <div key={metric}><span>{i === 0 ? <Zap size={17} /> : i === 1 ? <ShieldCheck size={17} /> : <Clock3 size={17} />}</span><b>{metric}</b></div>)}</div>
      </section>

      <section className="experience" id="experience">
        <div className="section-intro">
          <span className="section-number">01</span><div><p>ONE CONNECTED EXPERIENCE</p><h2>From “I need…” to <em>“all sorted.”</em></h2></div>
          <p className="intro-copy">Switch views to experience Loomstay from both sides of the stay. Every interaction below is clickable.</p>
        </div>
        <div className="demo-toolbar"><ModeToggle mode={mode} setMode={setMode} /><span><span className="live-dot" /> Interactive prototype · No backend required</span></div>
        <div className={mode === "guest" ? "demo-canvas guest-canvas" : "demo-canvas staff-canvas"}>
          {mode === "guest" ? (
            <>
              <div className="journey-copy">
                <span className="journey-step">GUEST JOURNEY</span><h3>A better stay begins with one scan.</h3>
                <div className="journey-list">
                  <article className="active"><span>1</span><div><b>Open the hotel portal</b><p>A single QR at check-in. No downloads, passwords or app fatigue.</p></div></article>
                  <article><span>2</span><div><b>Ask, book or discover</b><p>Hotel services and local recommendations in one branded place.</p></div></article>
                  <article><span>3</span><div><b>Follow every request</b><p>Real-time updates replace uncertainty and repeated front desk calls.</p></div></article>
                </div>
                <div className="micro-proof"><ShieldCheck size={18} /><span><b>Private by design</b><small>Guest access ends automatically at checkout.</small></span></div>
              </div>
              <GuestPhone />
              <div className="context-panel">
                <p>YOUR STAY AT A GLANCE</p>
                <div className="context-card"><Wifi size={18} /><span><b>HarbourGuest</b><small>Wi-Fi · Tap to copy password</small></span><button onClick={() => setNotice(true)}>Copy</button></div>
                <div className="context-card"><Coffee size={18} /><span><b>Breakfast until 10:30</b><small>Level 1 · The Dining Room</small></span></div>
                <div className="context-card"><MapPin size={18} /><span><b>Neighbourhood guide</b><small>12 places picked by your hosts</small></span><ChevronRight size={17} /></div>
                <blockquote>“It feels like having the front desk in your pocket—without downloading another app.”<span>— Sample guest feedback</span></blockquote>
              </div>
            </>
          ) : <StaffDashboard />}
        </div>
      </section>

      <section className="benefits" id="benefits">
        <div className="section-intro light"><span className="section-number">02</span><div><p>SMALL TEAM. BIG-STAY ENERGY.</p><h2>Hospitality that scales<br /><em>without losing the human touch.</em></h2></div></div>
        <div className="benefit-grid">
          <article className="feature-card main-feature"><div className="feature-icon"><MessageCircle /></div><span>ONE SHARED INBOX</span><h3>No request gets lost between the desk, housekeeping and maintenance.</h3><div className="mini-inbox"><span>408</span><div><b>Extra towels, please</b><small>Housekeeping · Just now</small></div><i>NEW</i></div></article>
          <article className="feature-card"><div className="feature-icon"><Zap /></div><span>FASTER SERVICE</span><h3>Route requests to the right team automatically.</h3><p>Clear status, ownership and response times keep everyone aligned.</p><div className="bar-chart"><i style={{ height: "35%" }} /><i style={{ height: "52%" }} /><i style={{ height: "69%" }} /><i style={{ height: "84%" }} /><i style={{ height: "96%" }} /></div><small>Requests resolved within target</small></article>
          <article className="feature-card"><div className="feature-icon"><Star /></div><span>MORE REVENUE</span><h3>Surface the right upgrade at the right moment.</h3><p>Late checkout, breakfast and local experiences become easy to discover.</p><div className="upsell"><span><Coffee size={19} /></span><div><b>Breakfast add-on</b><small>$28 per guest</small></div><button>Add</button></div></article>
          <article className="feature-card quote-feature"><span>BUILT FOR YOUR HOTEL</span><h3>Your brand. Your service. Your guest relationship.</h3><p>Start with the tools your team actually needs—without replacing your PMS or adding enterprise complexity.</p><div className="fit-list"><span><Check />42-room boutique</span><span><Check />Independent motel</span><span><Check />Serviced apartments</span></div></article>
        </div>
        <div className="final-cta"><div><span>READY WHEN YOU ARE</span><h2>Turn every stay into<br />a better conversation.</h2><p>Explore a front desk experience designed for independent hotels.</p></div><button onClick={() => { setMode("guest"); document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" }); }}>Try the guest experience <ArrowRight /></button></div>
      </section>

      <footer><Logo /><p>Guest messaging and digital concierge for independent hotels.</p><span>Prototype · Sydney, Australia</span></footer>

      {notice && <div className="toast" role="status"><Check size={17} /><span>Demo action completed</span><button aria-label="Dismiss" onClick={() => setNotice(false)}><X size={15} /></button></div>}
    </main>
  );
}
