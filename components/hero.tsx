"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, CornerDownRight } from "lucide-react";
import { Aperture } from "@/components/aperture";
import { ButtonLink } from "@/components/site";
import { jumpToScroll } from "@/components/motion";
import { site } from "@/lib/content";
import "./hero.css";

const scenes = ["Fixture", "Station", "Evidence"] as const;
const anchorProgress = [0, 0.37, 0.88] as const;
const motionQuery = "(min-width: 1000px) and (min-height: 710px) and (prefers-reduced-motion: no-preference)";

function FixtureMap({ variant }: { variant: "desktop" | "still" }) {
  const positions = [103, 205, 307, 409, 511, 613];
  return <svg viewBox="0 0 716 400" className="fixture-map" aria-hidden="true">
    <defs>
      <pattern id={`station-grid-${variant}`} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="#f2e1ba" strokeOpacity=".13" /></pattern>
    </defs>
    <rect x="0" y="0" width="716" height="400" fill={`url(#station-grid-${variant})`} />
    <path className="map-outline" d="M15 171h686v143H15zM15 193h686M15 291h686M44 171v143m628-143v143" />
    <path className="map-ticks" d="M39 146h638m-638-6v12m638-12v12M39 341h638m-638-6v12m638-12v12" />
    {positions.map((x,index) => <g key={x} className={index === 3 ? "map-linked" : index === 4 ? "map-open" : "map-position"}>
      <circle cx={x} cy="242" r="36" />
      <circle className="map-inner" cx={x} cy="242" r="26" />
      <text x={x} y="247" textAnchor="middle">{String(index + 1).padStart(2,"0")}</text>
    </g>)}
    <path className="map-flow flow-a" pathLength="1" d="M227 75H307V117H409V203" />
    <path className="map-flow flow-b" pathLength="1" d="M555 75H497V143H431V210" />
    <g className="map-callout map-callout-a"><rect x="83" y="53" width="145" height="43" rx="3" /><text x="155" y="79" textAnchor="middle">A / E04</text></g>
    <g className="map-callout map-callout-b"><rect x="555" y="53" width="138" height="43" rx="3" /><text x="624" y="79" textAnchor="middle">B / E05</text></g>
    <g className="map-callout map-gap"><path d="M511 278v84h30" /><text x="552" y="367">05 / OPEN</text></g>
    <text className="map-caption" x="16" y="33">STATION S07 / FIXTURE MAP</text>
    <text className="map-caption" x="16" y="378">EXPECTED POSITIONS 01–06</text>
  </svg>;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = root.current;
    const screen = stage.current;
    if (!section || !screen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    section.dataset.entry = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.entry = "visible";
      observer.disconnect();
    }, { threshold: 0.48 });
    observer.observe(screen);

    return () => {
      observer.disconnect();
      delete section.dataset.entry;
    };
  }, []);

  useEffect(() => {
    if (!root.current || !stage.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const section = root.current;
    const media = gsap.matchMedia();

    media.add(motionQuery, () => {
      section.classList.add("has-station-scroll");
      const scene = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          pin: stage.current,
          start: () => `top ${document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 70}px`,
          end: () => `+=${Math.round(window.innerHeight * 0.96)}`,
          scrub: true,
          anticipatePin: 1,
          refreshPriority: 3,
          invalidateOnRefresh: true,
          onUpdate: ({ progress }) => {
            const next = progress >= 0.62 ? 2 : progress >= 0.18 ? 1 : 0;
            if (next !== current.current) {
              current.current = next;
              setActive(next);
            }
          },
        },
      });
      scene
        .fromTo(".station-camera", { scale: 1.42, xPercent: -3.5, yPercent: -4 }, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.55, ease: "power1.out" }, 0)
        .fromTo(".station-floor-lines", { opacity: 0, y: 15 }, { opacity: 0.65, y: 0, duration: 0.3 }, 0.2)
        .fromTo(".station-wash", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.45)
        .fromTo(".station-map-desktop", { autoAlpha: 0, y: 22, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.27 }, 0.55)
        .fromTo(".station-map-desktop .map-flow", { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.06, duration: 0.18 }, 0.67)
        .fromTo(".station-map-desktop .map-gap", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.13 }, 0.83)
        .fromTo(".station-timing", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
      trigger.current = scene.scrollTrigger ?? null;

      return () => {
        trigger.current = null;
        current.current = 0;
        setActive(0);
        section.classList.remove("has-station-scroll");
      };
    }, section);

    return () => media.revert();
  }, []);

  function go(index: number) {
    const scene = trigger.current;
    if (!scene) return;
    jumpToScroll(scene.start + (scene.end - scene.start) * anchorProgress[index] + 1);
  }

  return <section className="station-hero dark section" id="home-hero" ref={root} aria-labelledby="home-title">
    <div className="station-stage" ref={stage}>
      <div className="station-camera" aria-hidden="true">
        <picture>
          <source media="(max-width: 680px)" srcSet="/art/station-mobile.jpg" />
          <img src="/art/station.jpg" alt="" fetchPriority="high" width="1536" height="1024" />
        </picture>
      </div>
      <Aperture />
      <div className="station-shade" aria-hidden="true" />
      <div className="station-wash" aria-hidden="true" />
      <div className="station-floor-lines" aria-hidden="true" />
      <div className="station-light" aria-hidden="true" />
      <div className="station-map-desktop"><FixtureMap variant="desktop" /></div>
      <div className="wrap station-layout">
        <div className="station-copy">
          <p className="eyebrow">Factory Quality &amp; Changeovers</p>
          <h1 id="home-title" tabIndex={-1}>Reconstruct the<br className="station-line-break" /> fastening sequence<br className="station-line-break" /> after a tool swap.</h1>
          <p className="lead">{site.description}</p>
          <div className="actions"><ButtonLink href="/demo/">Explore the demo</ButtonLink><ButtonLink variant="outline" href="/pilot/">Request a paid pilot</ButtonLink></div>
        </div>
        <div className="station-footer">
          <a className="station-scroll" href="#station-evidence" onClick={event => {
            if (!trigger.current) return;
            event.preventDefault();
            go(2);
            stage.current?.querySelector<HTMLElement>(".station-result")?.focus({ preventScroll: true });
          }}><span><ArrowDown size={17} aria-hidden /></span>Follow the evidence</a>
          <p className="station-result" tabIndex={-1}><span>BH-104 · S07 · {site.dataLabel}</span><strong>{active === 2 ? "E04 + E05 → 04 · 05 OPEN" : "6 EXPECTED POSITIONS"}</strong><span className="visually-hidden">In the simulated case, E04 and E05 point to position 04. Position 05 has no matching completion record.</span></p>
          <div className="station-progress" role="group" aria-label="Hero scenes">
            {scenes.map((name,index) => <button key={name} type="button" aria-label={`Show ${name.toLowerCase()} scene`} aria-pressed={active === index} onClick={() => go(index)}><span>{String(index + 1).padStart(2,"0")}</span>{name}</button>)}
            <div aria-hidden="true" className="station-timing" />
          </div>
        </div>
      </div>
    </div>
    <div className="station-evidence" id="station-evidence">
      <div className="wrap station-evidence-inner">
        <div><p className="eyebrow"><CornerDownRight size={15} aria-hidden />Station S07 · {site.dataLabel}</p><h2>Two events. One position.</h2><p>E04 and E05 point to position 04. Position 05 has no matching completion record.</p></div>
        <FixtureMap variant="still" />
      </div>
    </div>
  </section>;
}
