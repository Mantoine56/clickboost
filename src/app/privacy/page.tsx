import { SiteNotice } from "@/components/site-notice";
import { gaMeasurementId } from "@/lib/analytics";
import { isPreview } from "@/lib/deployment";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/privacy", "Privacy policy", "How ClickBoost handles project briefs, search review requests, journal updates and website usage information, and how to contact us about your data.");

export default function Privacy() {
  const hasGoogleAnalytics = Boolean(gaMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID)) && !isPreview();
  return (
    <SiteNotice title="Privacy policy" path="/privacy">
      <p className="lead-paragraph">This page explains what happens to information you share with ClickBoost through this website.</p>
      <h2>When you get in touch</h2>
      <p>We use your name, email, selected service and message to understand your request and respond. You can choose to include your company, phone number and a budget. For a search review we also ask for a public URL, priority service, market and the action you want visitors to take.</p>
      <p>Your draft stays in the memory of this tab while you browse the site. We clear it when you send it, discard it or reload. If you start with a website address on the home page, we use it to fill in the request. We don’t run an automatic scan. A submission without JavaScript uses a short-lived confirmation cookie containing no form answers.</p>
      <p>Keep passwords, private links, patient details and other people’s personal information out of your message. We’ll arrange any necessary access to business tools with you separately.</p>
      <h2>Journal updates</h2>
      <p>If you request journal updates, your email address goes to the studio for confirmation. A project inquiry does not sign you up. You can withdraw your request or unsubscribe by emailing us.</p>
      <h2>Website and email providers</h2>
      <p>Vercel hosts this website and processes technical information such as your IP address and browser requests. We use Vercel Web Analytics to understand page visits, use of Lab demos, phone and email link taps and completed requests by service and referring page on this site. We keep names, contact details, submitted URLs and free text out of analytics. Our contact endpoint counts recent attempts using a hash of the network address to limit spam. We use short-lived request identifiers to prevent duplicate emails.</p>
      {hasGoogleAnalytics && (
        <p>We also use Google Analytics 4 to measure page visits, marketing campaign parameters, Lab demo interactions, phone and email link taps and completed requests by service and referring page. Google Analytics may set first-party cookies in your browser to distinguish visits and attribute campaigns, and processes usage data under Google’s terms. We never send names, email addresses, phone numbers, submitted URLs or message text to Google Analytics. See the <a className="text-link" href="https://policies.google.com/privacy">Google privacy policy</a> for details or to manage your settings.</p>
      )}
      <p>Resend delivers form submissions by email to the studio. We check whether the email was accepted, delivered or returned. Our providers may process information outside Canada. See the <a className="text-link" href="https://vercel.com/legal/privacy-policy">Vercel privacy policy</a> and <a className="text-link" href="https://resend.com/legal/privacy-policy">Resend privacy policy</a> for their practices.</p>
      <h2>Interactive work and other websites</h2>
      <p>The Lab runs in your browser. Saving a showroom photo, styled suit image or approved brief creates a file on your device. The inbox triage demo runs locally. We don’t receive what you type into the demo or the files you save. The showroom uses a virtual camera and never accesses your device’s camera.</p>
      <p>Booking and store pickup are simulations. They have no connection to a real clinic, retailer or payment system. When you follow a link to a client site or another service, its own privacy practices apply.</p>
      <h2>Access, corrections and deletion</h2>
      <p>Contact us below if you’d like to ask what we hold, correct information or request deletion. We may need to verify your identity and keep information where required by law.</p>
    </SiteNotice>
  );
}
