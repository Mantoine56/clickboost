import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { contact, industryLinks, serviceLinks } from "@/lib/site";
import { Logo } from "@/components/shared";

const groups = [
  { title: "Studio", links: [
    ["/portfolio", "Work"], ["/lab", "Lab"], ["/about", "About"], ["/blog", "Journal"],
    ["/blog#updates", "Journal updates"], ["/compare", "Comparisons"], ["/contact", "Contact"],
  ] },
  { title: "Services", links: [
    ...serviceLinks.map(s => ["/services/" + s.slug, s.name]), ["/search-review", "Search & Conversion Review"],
  ] },
  { title: "Industries", links: [
    ...industryLinks.map(s => ["/industries/" + s.slug, s.name]), ["/locations", "Locations"],
    ["/ottawa", "Ottawa"], ["/toronto", "Toronto"], ["/montreal", "Montréal"], ["/vancouver", "Vancouver"], ["/calgary", "Calgary"],
  ] },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-lead">
            <Logo />
            <p>Independent digital studio<br/> Ottawa, Ontario, Canada</p>
            <a href={"mailto:" + contact.email}>{contact.email}</a>
            <a href={"tel:" + contact.tel}>{contact.phone}</a>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <p>{title}</p>
              {links.map(([href, text]) => (
                <Link href={href} key={href} id={href === "/blog#updates" ? "footer-email" : undefined}>{text}</Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="footer-base">
          <span>© {new Date().getUTCFullYear()} ClickBoost</span>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <a href="#top">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
