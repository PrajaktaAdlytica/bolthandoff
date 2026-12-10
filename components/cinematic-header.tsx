"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Brand, BrandMark } from "@/components/branding";
import "./cinematic-header.css";

const links = [
  ["Home", "/#home-hero"],
  ["Platform", "/platform/"],
  ["Products", "/products/"],
  ["Request a paid pilot", "/pilot/"],
] as const;

export function CinematicHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    const background = [...document.querySelectorAll<HTMLElement>("main, .site-footer, .skip-link")];
    const originalInert = background.map(node => node.inert);
    document.body.style.overflow = "hidden";
    background.forEach(node => { node.inert = true; });
    const focus = requestAnimationFrame(() => firstLink.current?.focus({ preventScroll: true }));

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        toggle.current?.focus();
      }
      if (event.key !== "Tab") return;
      const items = header.current?.querySelectorAll<HTMLElement>("a[href], button");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(focus);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = originalOverflow;
      background.forEach((node, index) => { node.inert = originalInert[index]; });
    };
  }, [open]);

  return <>
    <a className="skip-link cinematic-skip" href="#home-hero">Skip to content</a>
    <header className="cinematic-header" data-scrolled={scrolled} data-menu-open={open} ref={header}>
      <div className="cinematic-bar">
        <div className="cinematic-brand"><Brand tone="dark" /></div>
        <button className="cinematic-toggle" type="button" ref={toggle} aria-expanded={open} aria-controls="cinematic-menu" onClick={() => setOpen(value => !value)}>
          <span className="cinematic-nav-label">{open ? "Close" : "Navigate"}</span>
          <span className="cinematic-bars" aria-hidden="true"><i /><i /></span>
        </button>
        <div className="cinematic-mark"><BrandMark tone="dark" size={28} /></div>
      </div>
      <div className="cinematic-menu" id="cinematic-menu" inert={!open} aria-hidden={!open} data-lenis-prevent>
        <nav aria-label="Main navigation">
          {links.map(([label, href], index) => <Link href={href} key={href} ref={index === 0 ? firstLink : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
      </div>
    </header>
  </>;
}
