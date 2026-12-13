"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { serviceLinks } from "@/lib/site";
import { Action, Logo } from "@/components/shared";

const links = [
  ["/portfolio", "Work"], ["/services", "Services"], ["/search-review", "Search review"],
  ["/lab", "Lab"], ["/about", "About"],
];
const services = [
  ["/services", "All services"],
  ...serviceLinks.map(s => ["/services/" + s.slug, s.name]),
  ["/industries", "Industries"],
];

export function Header() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const previousPage = useRef(pathname);

  useEffect(() => {
    if (previousPage.current === pathname) return;
    previousPage.current = pathname;
    if (!window.location.hash && header.current?.contains(document.activeElement)) {
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
  }, [pathname]);

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setExpanded(false);
    };
    // The menu changes with both available width and the user's font size.
    // Follow the CSS container query even if the viewport hasn't resized.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setExpanded(false);
      else dialog.current?.close();
    });
    observer.observe(menuButton.current!);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      observer.disconnect();
    };
  }, []);

  function link([href, name]: string[]) {
    const current = pathname === href;
    return (
      <Link href={href} key={href} aria-current={current ? "page" : undefined}
        onClick={() => { setExpanded(false); dialog.current?.close(); }}>
        {name}
      </Link>
    );
  }

  return (
    <header ref={header} className="site-header">
      <a className="skip" href="#main-content">Skip to content</a>
      <div className="wrap nav-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Main">
          {links.map(([path, name]) => path !== "/services" ? link([path, name]) : (
            <div key={path} className="services-drop"
              onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false); }}
              onKeyDown={e => {
                if (e.key === "Escape" && expanded) {
                  setExpanded(false);
                  trigger.current?.focus();
                }
              }}>
              <button ref={trigger} aria-expanded={expanded} aria-controls="service-links" onClick={() => setExpanded(!expanded)}>
                {name}<ChevronDown size={15} aria-hidden="true" />
              </button>
              <div id="service-links" className="service-links" hidden={!expanded}>{services.map(link)}</div>
            </div>
          ))}
        </nav>
        <div className="nav-actions">
          <Action href="/contact" kind="dark">Let’s talk</Action>
          <button ref={menuButton} className="menu-button" aria-label="Open menu" aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}><Menu aria-hidden="true" /></button>
        </div>
      </div>
      <noscript>
        <nav className="wrap plain-nav" aria-label="Site navigation">
          {links.map(([path, name]) => <Link href={path} key={path}>{name}</Link>)}
          <Link href="/blog">Journal</Link>
        </nav>
      </noscript>
      <dialog className="mobile-menu" ref={dialog} aria-label="Site menu"
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="mobile-sheet">
          <div className="wrap nav-inner">
            <span onClickCapture={() => dialog.current?.close()}><Logo /></span>
            <button className="menu-button" aria-label="Close menu" onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
          </div>
          <nav className="wrap mobile-nav" aria-label="Main menu">
            {links.map(link)}
            <Link href="/contact" onClick={() => dialog.current?.close()}>Let’s talk <ArrowUpRight aria-hidden="true" /></Link>
            <div>{[["/industries", "Industries"], ["/locations", "Locations"], ["/blog", "Journal"], ["/compare", "Comparisons"]].map(link)}</div>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
