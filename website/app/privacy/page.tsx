import type { Metadata } from "next";
import Link from "next/link";
import { Hotel } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Loomstay handles information submitted through its website and hotel guest platform.",
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <nav className="legal-nav">
        <Link className="brand" href="/"><span className="brand-mark"><Hotel size={19} /></span><span>Loomstay</span></Link>
        <Link href="/">Back to home</Link>
      </nav>
      <article className="legal-content">
        <span>LEGAL</span>
        <h1>Privacy Policy</h1>
        <p>Last updated: July 2026. This starter policy uses generic Loomstay contact details and should be reviewed before public launch.</p>
        <section><h2>1. About this policy</h2><p>This policy explains how Loomstay may collect, use, store and disclose personal information when people visit our website, request a demonstration or use a hotel experience powered by Loomstay.</p></section>
        <section><h2>2. Information we may collect</h2><p>Depending on how the service is configured, information may include contact details submitted for a demonstration, hotel and room context, guest requests, messages, feedback, service orders, staff account details and basic technical information such as browser or device data.</p></section>
        <section><h2>3. How information may be used</h2><p>Information may be used to provide the service, route and respond to guest requests, maintain security, support hotel teams, improve product reliability and respond to enquiries. Loomstay should not use guest information for unrelated advertising.</p></section>
        <section><h2>4. Hotels using Loomstay</h2><p>The hotel or accommodation provider is responsible for its own guest relationship and privacy obligations. Guests should also review the privacy information supplied by the property they are staying with.</p></section>
        <section><h2>5. Storage, access and security</h2><p>Loomstay uses reasonable technical and organisational safeguards designed to protect information. Access should be limited to authorised personnel and service providers who need it to operate the platform.</p></section>
        <section><h2>6. Retention and deletion</h2><p>Information should be kept only for as long as required for the service, security, legal or operational purposes. A guest, hotel or staff member may contact us to ask about access, correction or deletion, subject to applicable obligations.</p></section>
        <section><h2>7. Service providers and overseas processing</h2><p>Cloud hosting, storage, communications and monitoring providers may process information on Loomstay’s behalf. Before launch, this section should be updated with the providers and locations used by the production service.</p></section>
        <section><h2>8. Contact</h2><p>Questions or privacy requests can be sent to <a href="mailto:hello@loomstay.com.au">hello@loomstay.com.au</a>. Replace this generic address before launch.</p></section>
      </article>
    </main>
  );
}
