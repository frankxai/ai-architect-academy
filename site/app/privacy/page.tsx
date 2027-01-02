import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="shell mx-auto max-w-3xl space-y-6 px-6 py-16">
      <h1 className="text-3xl font-semibold">Privacy</h1>
      <p>Frank Riemer, proprietor of Starlight Intelligence, a Dutch eenmanszaak in Amsterdam, operates this site and is responsible for the personal data this notice covers. <a href="https://www.frankx.ai/legal/imprint">Business registration and contact details</a>.</p>
      <h2>Waitlist</h2>
      <p>When you choose to join, we use the email and any optional name or answers you submit to manage your place, understand demand, and contact you about the relevant launch. Joining is voluntary. You can withdraw permission by contacting us.</p>
      <p>The waitlist uses Upstash Redis for submissions and positions and may use Resend for the audience and email delivery. We keep the record while the waitlist and related follow-up are active, subject to removal requests and recordkeeping obligations. Keep sensitive or confidential details out of optional answers.</p>
      <h2>Hosting and measurement</h2>
      {process.env.CLOUDFLARE_EXPORT === "1" ? (
        <p>Cloudflare handles technical requests to deliver and secure the site. The site also uses Cloudflare Web Analytics, which sets no cookies, to understand aggregate use.</p>
      ) : (
        <p>Vercel handles technical requests to deliver and secure the site. The site also uses Vercel Web Analytics to understand aggregate use.</p>
      )}
      <h2>Privacy requests</h2>
      <p>For a privacy request, <a href="mailto:frank@frankx.ai?subject=AI%20Architect%20Academy%20privacy%20request">email Frank Riemer</a>. You can request access, correction, erasure, restriction or portability where applicable, object to processing or withdraw consent. You may lodge a complaint with the <a href="https://www.autoriteitpersoonsgegevens.nl/">Dutch Data Protection Authority</a>.</p>
    </article>
  );
}
