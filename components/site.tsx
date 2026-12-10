"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Brand } from "@/components/branding";
import { CinematicHeader } from "@/components/cinematic-header";
import { products } from "@/lib/content";

export function ButtonLink({ href, children, variant = "primary", icon = true }: { href: string; children: ReactNode; variant?: "primary" | "outline" | "dark" | "light"; icon?: boolean }) {
  return <Link href={href} className={`button button-${variant}`}>{children}{icon && <ArrowUpRight size={17} aria-hidden />}</Link>;
}

const nav = [
  ["Platform", "/platform/"], ["Use cases", "/solutions/"], ["Pricing", "/pricing/"], ["Resources", "/resources/"],
] as const;

export function Header() {
  const pathname = usePathname();
  return pathname === "/" ? <CinematicHeader /> : <StandardHeader pathname={pathname} />;
}

function StandardHeader({ pathname }: { pathname: string }) {
  const desktop = useRef<HTMLDetailsElement>(null);
  const mobile = useRef<HTMLDetailsElement>(null);
  function closeMenus() {
    if (desktop.current) desktop.current.open = false;
    if (mobile.current) mobile.current.open = false;
  }

  useEffect(closeMenus, [pathname]);

  useEffect(() => {
    function outside(event: PointerEvent) {
      for (const panel of [desktop.current, mobile.current]) {
        if (panel?.open && event.target instanceof Node && !panel.contains(event.target)) panel.open = false;
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      for (const panel of [desktop.current, mobile.current]) {
        if (panel?.open) {
          panel.open = false;
          panel.querySelector("summary")?.focus();
        }
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return <>
    <a className="skip-link" href="#content">Skip to content</a>
    <header className="site-header">
      <div className="reading-progress" aria-hidden="true"><span /></div>
      <div className="header-inner wrap">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          <details className="nav-products" ref={desktop}>
            <summary>Products <ArrowDownRight size={14} aria-hidden /></summary>
            <div className="nav-panel">
              {products.map(p => <Link onClick={closeMenus} key={p.slug} href={`/products/${p.slug}/`}><strong>{p.name}</strong><span>{p.lead}</span></Link>)}
              <Link onClick={closeMenus} className="all-products" href="/products/">All products <ArrowRight size={15} aria-hidden /></Link>
            </div>
          </details>
          {nav.map(([name, href]) => <Link aria-current={pathname === href ? "page" : undefined} key={href} href={href}>{name}</Link>)}
        </nav>
        <div className="header-actions"><Link className="sign-in" href="/sign-in/">Sign in</Link><ButtonLink href="/pilot/" variant="dark">Request a paid pilot</ButtonLink></div>
        <details className="mobile-nav" ref={mobile}>
          <summary><Menu size={21} aria-hidden /><span className="visually-hidden">Open navigation</span></summary>
          <nav aria-label="Mobile navigation">
            <Link onClick={closeMenus} href="/products/">All products</Link>
            {products.map(p => <Link onClick={closeMenus} className="sub" href={`/products/${p.slug}/`} key={p.slug}>{p.name}</Link>)}
            {nav.map(([name, href]) => <Link onClick={closeMenus} key={href} href={href}>{name}</Link>)}
            <Link onClick={closeMenus} href="/demo/">Explore the demo</Link><Link onClick={closeMenus} href="/sign-in/">Sign in</Link>
          </nav>
        </details>
      </div>
    </header>
  </>;
}

const footerGroups = [
  { name: "Products", links: products.map(p => [p.name, `/products/${p.slug}/`]) },
  { name: "Explore", links: [["Platform", "/platform/"], ["Use cases", "/solutions/"], ["Pricing", "/pricing/"], ["Evaluation", "/results/"], ["Why change", "/why-change/"]] },
  { name: "Company", links: [["About", "/about/"], ["Contact", "/contact/"], ["Resources", "/resources/"], ["Trust", "/trust/"], ["Sign in", "/sign-in/"]] },
];

export function Footer() {
  return <footer className="site-footer">
    <div className="footer-main wrap">
      <div><Brand tone="dark" /><p>Factory quality &amp; changeovers</p><Link className="text-link" href="/demo/">Explore the demo <ArrowUpRight size={16} aria-hidden /></Link></div>
      {footerGroups.map(group => <nav aria-label={group.name} key={group.name}><strong>{group.name}</strong>{group.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>)}
    </div>
    <div className="footer-base wrap"><span>© 2026 BoltHandoff</span><div><Link href="/privacy/">Privacy</Link><Link href="/terms/">Terms</Link></div><span>Research-stage concept</span></div>
  </footer>;
}
