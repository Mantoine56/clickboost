import { SiteNotice } from "@/components/site-notice";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/terms", "Website terms", "How to use the ClickBoost website, project examples and interactive Lab, and what to expect when you request a service.");

export default function Terms() {
  return (
    <SiteNotice title="Website terms" path="/terms">
      <p className="lead-paragraph">Use this site to explore ClickBoost’s work, try our demonstrations and ask us about a project.</p>
      <h2>Starting a project</h2>
      <p>A message or review request starts a conversation. We agree on the work, responsibilities and commercial terms separately before a project begins. Search positions, traffic, sales and inquiries depend on many factors and can’t be guaranteed.</p>
      <h2>Examples and demonstrations</h2>
      <p>Our journal and guides offer general information. The sample search audit uses fictional data. Lab examples demonstrate design and software techniques. They don’t take orders, book appointments or provide professional, medical or financial advice.</p>
      <h2>Creative work</h2>
      <p>The writing, illustrations, code, designs, photographs and marks shown here belong to ClickBoost, our clients or their respective owners. You can share links to these pages and save a personal reference where a demo offers a download. Contact us before reproducing or using project materials commercially.</p>
      <h2>Using the website</h2>
      <p>Use the forms for genuine inquiries. Please don’t send spam, interfere with the service or share information you aren’t entitled to provide. Links to other websites are included for context. Those websites may change after we link to them.</p>
    </SiteNotice>
  );
}
