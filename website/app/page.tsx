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
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";

type Mode = "guest" | "staff";
type RequestStatus = "New" | "In progress" | "Resolved";

// Replace these generic launch details when Loomstay's public contact details are ready.
const SITE_CONFIG = {
  contactEmail: "hello@loomstay.com.au",
  businessName: "Loomstay",
};

const bookingHref = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent("Loomstay demo request")}`;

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

const featureCards = [
  { icon: QrCode, eyebrow: "QR GUEST PORTAL", title: "One simple doorway to the whole stay.", body: "Guests scan the card in their room to open a portal carrying your hotel's branding." },
  { icon: ConciergeBell, eyebrow: "HOTEL GUIDE", title: "The answers guests ask for most.", body: "Keep Wi-Fi, breakfast, facilities, checkout details and local recommendations together." },
  { icon: MessageCircle, eyebrow: "GUEST REQUESTS", title: "Requests reach the right team.", body: "Housekeeping, maintenance and front-desk needs arrive with room and stay context." },
  { icon: ShoppingBag, eyebrow: "ORDERING & AMENITIES", title: "Useful add-ons, easy to discover.", body: "Put room service, breakfast and late checkout within reach when guests need them." },
  { icon: Star, eyebrow: "PRIVATE FEEDBACK", title: "Hear about problems while you can help.", body: "Give guests a quiet path to share concerns before they become public reviews." },
  { icon: Users, eyebrow: "ONE STAFF INBOX", title: "Clear ownership for a small team.", body: "Keep conversations, status and responsibility visible across the front desk and operations." },
];

const faqs = [
  ["Do we need to replace our PMS?", "No. Loomstay is designed to work alongside your existing hotel systems. It gives guests a simple digital front door and your team a shared service workspace."],
  ["Do guests need to download an app?", "No. Guests open the hotel portal from a QR code or link in their phone browser."],
  ["What happens when a guest checks out?", "Guest access can expire at checkout, helping prevent a previous guest from using an active stay portal."],
  ["How much setup work is involved?", "Loomstay can prepare the portal structure and print-ready QR artwork with you. Your hotel supplies its branding, guide content and service details."],
  ["Is Loomstay only for boutique hotels?", "It is built first for independent hotels, motels and serviced apartments with lean teams, including operators managing more than one property."],
  ["Can we start with only the features we need?", "Yes. The product is designed to support a focused rollout rather than forcing a large enterprise-style implementation."],
];

function Logo() {
  return (
    <Link className="brand" href="/" aria-label="Loomstay home">
      <span className="brand-mark"><Hotel size={19} strokeWidth={2.4} /></span>
      <span>Loomstay</span>
    </Link>
  );
}

function ModeToggle({ mode, setMode }: { mode: Mode; setMode: (mode: Mode) => void }) {
  return (
    <div className="mode-toggle" role="group" aria-label="Choose demo view">
      <button type="button" className={mode === "guest" ? "active" : ""} onClick={() => setMode("guest")}>
        <DoorOpen size={15} /> Guest view
      </button>
      <button type="button" className={mode === "staff" ? "active" : ""} onClick={() => setMode("staff")}>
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
    <div className={`phone ${compact ? "compact" : ""}`} aria-label="Interactive guest portal example">
      <div className="phone-top"><span>9:41</span><span className="island" /><span>● ◒</span></div>
      <div className="phone-screen">
        <header className="guest-header">
          <div>
            <small>THE HARBOUR HOUSE</small>
            <h3>Good evening, Sofia</h3>
            <p>Room 408 · Checking out Sunday</p>
          </div>
          <span className="phone-icon" aria-hidden="true"><Bell size={18} /></span>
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
                <button type="button" key={label} className={selected === label ? "selected" : ""} onClick={() => {
                  setSelected(label);
                  setMessage(label === "Housekeeping" ? "Could I please get two extra towels?" : `I need some help with ${label.toLowerCase()}.`);
                }}>
                  <span className={`service-icon ${color}`}><Icon size={17} /></span>
                  {label}<ChevronRight size={13} />
                </button>
              ))}
            </div>
            <form className="message-box" onSubmit={submit}>
              <label htmlFor={`message-${compact ? "compact" : "full"}`}>{selected} request</label>
              <textarea id={`message-${compact ? "compact" : "full"}`} value={message} onChange={(e) => setMessage(e.target.value)} />
              <button type="submit">Send request <ArrowRight size={15} /></button>
            </form>
          </>
        ) : (
          <div className="sent-state">
            <div className="success-icon"><Check size={25} /></div>
            <h4>We’ve got it</h4>
            <p>Your {selected.toLowerCase()} request has been sent to the right team.</p>
            <div className="status-line"><span /><div><b>Request received</b><small>Updates will appear here</small></div></div>
            <div className="chat-bubble">{message}</div>
            <button type="button" onClick={() => setSent(false)}>Send another request</button>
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
  const [statuses, setStatuses] = useState<Record<number, RequestStatus>>(() => Object.fromEntries(requests.map((request) => [request.id, request.status])));
  const [assigned, setAssigned] = useState(false);
  const visible = filter === "All" ? requests : requests.filter((request) => statuses[request.id] === filter);
  const selected = requests.find((request) => request.id === selectedId) ?? requests[0];
  const currentStatus = statuses[selected.id];

  function advance() {
    setStatuses((old) => ({ ...old, [selected.id]: currentStatus === "New" ? "In progress" : "Resolved" }));
    setAssigned(true);
  }

  return (
    <div className={`dashboard-shell ${hero ? "hero-dashboard" : ""}`} aria-label="Interactive staff inbox example">
      <aside className="side-nav">
        <Logo />
        <div className="property-pill"><span>HH</span><div><b>Harbour House</b><small>42 rooms</small></div></div>
        <nav aria-label="Example staff navigation">
          <span className="active"><MessageCircle size={17} /><b>Requests</b><em>3</em></span>
          <span><Users size={17} /><b>Stays</b></span>
          <span><ConciergeBell size={17} /><b>Hotel guide</b></span>
          <span><Star size={17} /><b>Feedback</b></span>
        </nav>
        <div className="agent"><span>AS</span><div><b>Alex Smith</b><small>Front desk</small></div></div>
      </aside>
      <section className="request-list">
        <div className="dash-heading"><div><small>TODAY</small><h3>Guest requests</h3></div><span className="demo-label">DEMO</span></div>
        <div className="stats-row">
          <span><b>{requests.filter((request) => statuses[request.id] === "New").length}</b> New</span>
          <span><b>{requests.filter((request) => statuses[request.id] === "In progress").length}</b> In progress</span>
          <span><b>{requests.filter((request) => statuses[request.id] === "Resolved").length}</b> Resolved</span>
        </div>
        <div className="filters">
          {["All", "New", "In progress"].map((item) => <button type="button" key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
        <div className="tickets">
          {visible.map((item) => (
            <button type="button" className={selected.id === item.id ? "ticket active" : "ticket"} key={item.id} onClick={() => setSelectedId(item.id)}>
              <span className="room">{item.room}</span>
              <span className="ticket-copy"><b>{item.title}</b><small>{item.guest} · {item.category}</small></span>
              <span className="ticket-meta"><small>{item.time}</small><i className={statuses[item.id].toLowerCase().replace(" ", "-")}>{statuses[item.id]}</i></span>
            </button>
          ))}
        </div>
      </section>
      <section className="request-detail">
        <div className="detail-top"><span className="avatar">SM</span><div><b>{selected.guest}</b><small>Room {selected.room} · In house</small></div></div>
        <div className="request-title"><span className={selected.priority === "High" ? "priority high" : "priority"}>{selected.priority}</span><h3>{selected.title}</h3><p>{selected.category} · Received {selected.time} ago</p></div>
        <div className="conversation">
          <div className="system-note"><Clock3 size={13} /> Request created from guest portal</div>
          <div className="guest-message">Hi, could I please get two extra bath towels when you have a moment?<small>9:37 PM</small></div>
          {assigned && <div className="staff-message">Of course — housekeeping has been notified.<small>9:39 PM · Alex</small></div>}
        </div>
        <div className="response-box">
          <input aria-label="Reply to guest" placeholder="Reply to Sofia…" />
          <div><span>Private note</span><button type="button" onClick={advance} disabled={currentStatus === "Resolved"}>{currentStatus === "New" ? "Assign to me" : currentStatus === "In progress" ? "Resolve request" : "Resolved"} <ArrowRight size={14} /></button></div>
        </div>
      </section>
    </div>
  );
}

function DemoForm() {
  const [name, setName] = useState("");
  const [hotel, setHotel] = useState("");
  const [email, setEmail] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Loomstay demo request${hotel ? ` — ${hotel}` : ""}`);
    const body = encodeURIComponent(`Name: ${name}\nHotel: ${hotel}\nEmail: ${email}\n\nI'd like to learn more about Loomstay.`);
    window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
  }

  return (
    <form className="demo-form" onSubmit={submit}>
      <div><label htmlFor="name">Your name</label><input id="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" /></div>
      <div><label htmlFor="hotel">Hotel or property</label><input id="hotel" required value={hotel} onChange={(event) => setHotel(event.target.value)} placeholder="Harbour House" /></div>
      <div><label htmlFor="email">Work email</label><input id="email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="alex@hotel.com" /></div>
      <button type="submit">Request a demo <ArrowRight size={17} /></button>
      <small>This opens your email app. Replace the generic Loomstay contact address before launch.</small>
    </form>
  );
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("guest");
  const [notice, setNotice] = useState("");
  const metrics = useMemo(() => mode === "guest" ? ["No app required", "Access expires at checkout", "Your hotel’s branding"] : ["One shared inbox", "Clear ownership", "Works alongside your PMS"], [mode]);

  async function copyWifi() {
    try {
      await navigator.clipboard.writeText("HarbourGuest");
      setNotice("Wi-Fi password copied");
    } catch {
      setNotice("Wi-Fi password: HarbourGuest");
    }
  }

  return (
    <main id="top">
      <nav className="top-nav">
        <Logo />
        <div className="nav-links"><a href="#how-it-works">How it works</a><a href="#features">Features</a><a href="#pricing">Plans</a><a href="#faq">FAQ</a></div>
        <a className="nav-cta" href={bookingHref}>Book a demo <ArrowRight size={15} /></a>
      </nav>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /><Sparkles size={14} /> The digital front desk for independent hotels</div>
          <h1>One QR card in every room.<br /><em>Your whole hotel in their pocket.</em></h1>
          <p>Guests scan the card in their room to open your hotel’s own portal—Wi-Fi, hotel guide, requests, feedback and ordering, with no app required. Your team sees everything in one inbox, so nothing gets missed.</p>
          <div className="hero-actions">
            <a className="primary" href={bookingHref}>Book a demo <ArrowRight size={17} /></a>
            <button type="button" className="secondary" onClick={() => document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" })}><QrCode size={17} /> Try the live demo</button>
          </div>
          <div className="proof segments"><span>Boutique hotels</span><span>Motels</span><span>Serviced apartments</span></div>
        </div>
        <div className="hero-stage">
          <div className="stage-glow" />
          <div className="stage-label"><span>TRY IT — NO SIGNUP</span><ModeToggle mode={mode} setMode={setMode} /></div>
          {mode === "guest" ? <GuestPhone compact /> : <StaffDashboard hero />}
          <div className="floating-card reply"><span><Bell size={16} /></span><div><b>Team update</b><strong>Housekeeping notified</strong></div></div>
          <div className="floating-card handled"><Check size={15} /><span>Request handled</span></div>
        </div>
        <div className="metrics-strip">{metrics.map((metric, index) => <div key={metric}><span>{index === 0 ? <Zap size={17} /> : index === 1 ? <ShieldCheck size={17} /> : <Hotel size={17} />}</span><b>{metric}</b></div>)}</div>
      </section>

      <section className="problem-section" aria-labelledby="problem-heading">
        <div className="compact-intro"><span>THE EVERYDAY GAP</span><h2 id="problem-heading">Small service moments should not become big frustrations.</h2></div>
        <div className="problem-grid">
          <article><MessageCircle /><h3>Requests get scattered</h3><p>Calls, paper notes and verbal handovers make it easy for a task to lose its owner.</p></article>
          <article><Wifi /><h3>The desk repeats answers</h3><p>Wi-Fi, breakfast and checkout questions interrupt the team throughout every shift.</p></article>
          <article><Star /><h3>Feedback arrives too late</h3><p>A guest may post a public review before the hotel gets a fair chance to make things right.</p></article>
        </div>
      </section>

      <section className="experience" id="experience">
        <div className="section-intro">
          <span className="section-number">01</span><div><p>ONE CONNECTED EXPERIENCE</p><h2>From “I need…” to <em>“all sorted.”</em></h2></div>
          <p className="intro-copy">Switch views to experience Loomstay from both sides of the stay. The guest request and staff workflow below are interactive.</p>
        </div>
        <div className="demo-toolbar"><ModeToggle mode={mode} setMode={setMode} /><span><span className="live-dot" /> Interactive product tour · Try it now</span></div>
        <div className={mode === "guest" ? "demo-canvas guest-canvas" : "demo-canvas staff-canvas"}>
          {mode === "guest" ? (
            <>
              <div className="journey-copy">
                <span className="journey-step">GUEST JOURNEY</span><h3>A better stay begins with one scan.</h3>
                <div className="journey-list">
                  <article className="active"><span>1</span><div><b>Open the hotel portal</b><p>A QR card in the room. No download or app fatigue.</p></div></article>
                  <article><span>2</span><div><b>Ask, order or discover</b><p>Hotel services and local recommendations in one branded place.</p></div></article>
                  <article><span>3</span><div><b>Follow every request</b><p>Clear updates replace uncertainty and repeated front-desk calls.</p></div></article>
                </div>
                <div className="micro-proof"><ShieldCheck size={18} /><span><b>Private by design</b><small>Guest access can end automatically at checkout.</small></span></div>
              </div>
              <GuestPhone />
              <div className="context-panel">
                <p>YOUR STAY AT A GLANCE</p>
                <div className="context-card"><Wifi size={18} /><span><b>HarbourGuest</b><small>Wi-Fi · Tap to copy password</small></span><button type="button" onClick={copyWifi}>Copy</button></div>
                <div className="context-card"><Coffee size={18} /><span><b>Breakfast until 10:30</b><small>Level 1 · The Dining Room</small></span></div>
                <div className="context-card"><MapPin size={18} /><span><b>Neighbourhood guide</b><small>Places picked by your hosts</small></span><ChevronRight size={17} /></div>
                <div className="qr-card-mini"><QrCode size={42} /><span><b>Scan. Tap. Sorted.</b><small>Guest guide & services · The Harbour House</small></span></div>
              </div>
            </>
          ) : <StaffDashboard />}
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-intro">
          <span className="section-number">02</span><div><p>THE STAY, IN ONE PLACE</p><h2>Everything guests need.<br /><em>Nothing extra to install.</em></h2></div>
          <p className="intro-copy">Start with the guest experience and operational tools that make sense for an independent hotel.</p>
        </div>
        <div className="feature-coverage-grid">
          {featureCards.map(({ icon: Icon, eyebrow, title, body }) => <article key={eyebrow}><span className="coverage-icon"><Icon /></span><small>{eyebrow}</small><h3>{title}</h3><p>{body}</p></article>)}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-intro">
          <span className="section-number">03</span><div><p>SETUP WITHOUT THE HEADACHE</p><h2>From your hotel details<br /><em>to one calm inbox.</em></h2></div>
        </div>
        <div className="how-layout">
          <div className="owner-steps">
            <article><span>1</span><div><h3>We shape your hotel portal</h3><p>Add your branding, guest guide, services, request categories and operating details.</p></div></article>
            <article><span>2</span><div><h3>Place a QR card in each room</h3><p>Use the print-ready artwork on a bedside card, room compendium or welcome material.</p></div></article>
            <article><span>3</span><div><h3>Your team works from one inbox</h3><p>Guest needs arrive with room context so staff can assign, update and resolve them.</p></div></article>
          </div>
          <div className="qr-card-large">
            <span className="qr-hotel-mark"><Hotel size={20} /></span>
            <small>THE HARBOUR HOUSE</small>
            <h3>Your stay,<br />one scan away.</h3>
            <div className="qr-art" aria-hidden="true"><QrCode size={116} strokeWidth={1.25} /></div>
            <p>Hotel guide · Guest requests · Room service</p>
            <b>SCAN WITH YOUR PHONE CAMERA</b>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div className="section-intro light"><span className="section-number">04</span><div><p>SMALL TEAM. FIVE-STAR RESPONSIVENESS.</p><h2>Hospitality that scales<br /><em>without losing the human touch.</em></h2></div></div>
        <div className="benefit-grid">
          <article className="feature-card main-feature"><div className="feature-icon"><MessageCircle /></div><span>ONE SHARED INBOX</span><h3>No request gets lost between the desk, housekeeping and maintenance.</h3><div className="mini-inbox"><span>408</span><div><b>Extra towels, please</b><small>Housekeeping · Just now</small></div><i>NEW</i></div></article>
          <article className="feature-card"><div className="feature-icon"><Zap /></div><span>CLEARER SERVICE</span><h3>Send requests to the right team and keep ownership visible.</h3><p>Status, responsibility and conversation context help everyone stay aligned.</p><div className="status-stack"><span><Check /> Received</span><span><Users /> Assigned</span><span><ShieldCheck /> Resolved</span></div></article>
          <article className="feature-card"><div className="feature-icon"><Coffee /></div><span>EASY ADD-ONS</span><h3>Late checkout and breakfast, one tap away.</h3><p>Make useful services easy to find without turning hospitality into a hard sell.</p><div className="upsell"><span><Coffee size={19} /></span><div><b>Breakfast add-on</b><small>Available until 9:00 PM</small></div><button type="button">View</button></div></article>
          <article className="feature-card quote-feature"><span>BUILT FOR YOUR HOTEL</span><h3>Your brand. Not a PMS replacement. Built for small teams.</h3><p>Start with the tools your team actually needs—without replacing your PMS or adding enterprise complexity.</p><div className="fit-list"><span><Check />Independent hospitality</span><span><Check />Lean operational teams</span><span><Check />Single or multiple properties</span></div></article>
        </div>
      </section>

      <section className="pricing-section" id="pricing">
        <div className="section-intro">
          <span className="section-number">05</span><div><p>START AT THE RIGHT SIZE</p><h2>Simple plans for<br /><em>independent stays.</em></h2></div>
          <p className="intro-copy">Pricing is tailored during the early release so each hotel starts with the right rooms, team access and feature set.</p>
        </div>
        <div className="pricing-grid">
          <article className="pricing-card featured"><span>FOUNDING PARTNER</span><h3>Help shape Loomstay</h3><p>For the first group of independent hotels introducing the platform with direct founder support.</p><ul><li><Check />Guided portal setup</li><li><Check />Print-ready QR artwork</li><li><Check />Priority onboarding support</li><li><Check />Early-partner rate</li></ul><a href={bookingHref}>Join the founding group <ArrowRight /></a></article>
          <article className="pricing-card"><span>STARTER</span><h3>For a focused property</h3><p>A simple guest portal and operational inbox for a smaller independent stay.</p><ul><li><Check />QR guest access</li><li><Check />Hotel guide</li><li><Check />Guest requests</li><li><Check />Core staff access</li></ul><a href={bookingHref}>Discuss Starter <ArrowRight /></a></article>
          <article className="pricing-card"><span>GROWTH</span><h3>For a growing operation</h3><p>Broader guest services and team workflows for larger or multi-property operators.</p><ul><li><Check />Everything in Starter</li><li><Check />Ordering and feedback</li><li><Check />Expanded staff access</li><li><Check />Multi-property options</li></ul><a href={bookingHref}>Discuss Growth <ArrowRight /></a></article>
        </div>
        <p className="pricing-note">No per-guest fee or public price is shown during the founding release. Final inclusions are confirmed in your demo.</p>
      </section>

      <section className="faq-section" id="faq">
        <div className="faq-heading"><span>COMMON QUESTIONS</span><h2>A straightforward start.</h2><p>Answers for owners and operators evaluating a digital guest experience.</p></div>
        <div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-copy"><span>READY WHEN YOU ARE</span><h2>Turn every stay into<br />a better conversation.</h2><p>Tell us about your property and we’ll arrange a practical walkthrough around your current guest-service workflow.</p><a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a></div>
        <DemoForm />
      </section>

      <footer>
        <Logo />
        <p>QR guest portal and digital concierge for independent hotels.</p>
        <nav aria-label="Legal links"><a href={`mailto:${SITE_CONFIG.contactEmail}`}>Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
        <span>{SITE_CONFIG.businessName} · Sydney, Australia</span>
      </footer>

      {notice && <div className="toast" role="status"><Check size={17} /><span>{notice}</span><button type="button" aria-label="Dismiss" onClick={() => setNotice("")}>×</button></div>}
    </main>
  );
}
