import type { Metadata } from "next";
import Link from "next/link";
import { Hotel } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using the Loomstay website and hotel guest platform.",
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <nav className="legal-nav">
        <Link className="brand" href="/"><span className="brand-mark"><Hotel size={19} /></span><span>Loomstay</span></Link>
        <Link href="/">Back to home</Link>
      </nav>
      <article className="legal-content">
        <span>LEGAL</span>
        <h1>Terms of Use</h1>
        <p>Last updated: July 2026. These starter terms use generic business details and should be reviewed before public launch or customer contracting.</p>
        <section><h2>1. About Loomstay</h2><p>Loomstay provides a digital guest portal and operational tools intended to help accommodation providers share information, receive requests and coordinate guest services.</p></section>
        <section><h2>2. Website information</h2><p>Information on this marketing website is general and may change as Loomstay develops. Product examples, sample properties and demonstration content are illustrative and do not represent customer performance results.</p></section>
        <section><h2>3. Acceptable use</h2><p>Users must not misuse the service, attempt unauthorised access, interfere with its operation, submit unlawful or harmful content, or use another guest’s or staff member’s access details.</p></section>
        <section><h2>4. Hotel responsibilities</h2><p>Each hotel remains responsible for its guest service, staff actions, property information, fulfilment of requests, pricing, safety procedures and compliance with laws applying to its operation.</p></section>
        <section><h2>5. Availability and changes</h2><p>Loomstay may update, suspend or change parts of the service. Specific availability, support levels, pricing and included features should be set out in the agreement provided to each hotel.</p></section>
        <section><h2>6. Intellectual property</h2><p>The Loomstay name, website design, software and product materials are owned by or licensed to Loomstay. Hotels retain responsibility for and rights in the branding, text, images and other content they provide.</p></section>
        <section><h2>7. Liability</h2><p>To the extent permitted by law, Loomstay is not responsible for indirect loss or hotel operational decisions made using general website information. Nothing in these terms excludes rights that cannot legally be excluded.</p></section>
        <section><h2>8. Contact</h2><p>Questions about these terms can be sent to <a href="mailto:hello@loomstay.com.au">hello@loomstay.com.au</a>. Replace this generic address and add the registered operator details before launch.</p></section>
      </article>
    </main>
  );
}
