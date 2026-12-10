"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { site, useCases } from "@/lib/content";
import { events } from "@/lib/cases";
import { jumpToScroll } from "@/components/motion";
import { ButtonLink } from "@/components/site";

const steps = [
  ["Count the records", "Both exports report OK. Counting the records gives you six, but that does not identify six distinct positions."],
  ["Find the restart", "The recorded restart separates the two histories. Controller B requires a documented +42-second station offset."],
  ["Align the events", "E04 and E05 both point to position 04 when you check the fixture maps."],
  ["Inspect the gap", "Position 05 has no matched completion record. It stays open for the reviewer."],
] as const;

const desktopPin = "(min-width: 1000px) and (min-height: 690px) and (prefers-reduced-motion: no-preference)";

export function CaseStory({ standalone = false }: { standalone?: boolean }) {
  const outer = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [phase, setPhase] = useState(3);

  useEffect(() => {
    if (standalone) return;
    const mm = gsap.matchMedia();
    mm.add(desktopPin, () => {
      if (!outer.current || !pin.current) return;
      const sketch = gsap.utils.selector(pin.current);
      const phaseAt = (progress: number) => Math.min(3, Math.floor(progress * 4));
      const investigation = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: outer.current,
          pin: pin.current,
          start: "top 62px",
          end: "+=1180",
          anticipatePin: 1,
          refreshPriority: 2,
          scrub: true,
          onUpdate: self => setPhase(phaseAt(self.progress)),
          onRefresh: self => setPhase(phaseAt(self.progress)),
        },
      });
      investigation
        .fromTo(sketch(".case-physical img"), { scale: 1.24, xPercent: 2 }, { scale: 1, xPercent: -2, duration: 0.65 }, 0)
        .fromTo(sketch(".case-physical"), { opacity: 0.43 }, { opacity: 0.08, duration: 0.49 }, 0.20)
        .fromTo(sketch(".story-specimen"), { y: 17, scale: 0.94 }, { y: 0, scale: 1, duration: 0.40 }, 0)
        .fromTo(sketch(".specimen-scan"), { xPercent: -100 }, { xPercent: 460, duration: 0.54 }, 0.43)
        .fromTo(sketch(".case-progress"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
      trigger.current = investigation.scrollTrigger ?? null;
      setPhase(phaseAt(trigger.current?.progress ?? 0));
      return () => { trigger.current = null; setPhase(3); };
    });
    return () => mm.revert();
  }, [standalone]);

  function selectPhase(next: number) {
    setPhase(next);
    if (trigger.current) jumpToScroll(trigger.current.start + (trigger.current.end - trigger.current.start) * (next + 0.28) / 4);
  }

  return <section id="problem" className={`evidence-chapter section dark ${standalone ? "standalone-story" : ""}`} ref={outer} aria-labelledby="problem-title">
    <div ref={pin} className="evidence-pin">
      {!standalone && <div className="case-physical" aria-hidden="true"><picture><source media="(max-width: 680px)" srcSet="/art/station-mobile.jpg" /><img src="/art/station.jpg" alt="" loading="lazy" width={1536} height={1024} /></picture></div>}
      <div className="technical-grid" aria-hidden="true" />
      <div className="wrap evidence-layout">
        <div className="evidence-copy">
          <p className="eyebrow"><TriangleAlert size={15} aria-hidden />The problem</p>
          <h2 id="problem-title">Six OK records.<br />Which six joints?</h2>
          <p className="lead">{steps[phase][1]}</p>
          <div className="story-control" role="group" aria-label="Evidence sequence">{steps.map(([name], index) => <button key={name} aria-pressed={phase === index} onClick={() => selectPhase(index)}><span aria-hidden>{String(index+1).padStart(2,"0")}</span>{name}</button>)}</div>
          <Link className="text-link" href="/why-change/">Why the count can be misleading <ArrowRight size={16} aria-hidden /></Link>
        </div>
        <div className="story-specimen" data-phase={phase}>
          <div className="specimen-top"><span>BH-104 / STATION S07</span><span>{site.dataLabel}</span></div>
          <div className="specimen-graph">
            {!standalone && <div className="specimen-scan" aria-hidden="true" />}
            <div className="restart-seam"><TriangleAlert size={15} aria-hidden /><span>Restart <time>08:14:27</time></span></div>
            <div className="specimen-events">{events.map((event,index) => <div key={event.id} className={`spec-event ${index===3 ? "merge-a" : index===4 ? "merge-b" : ""}`}><b>{event.id}</b><small>{event.controller} · OK</small></div>)}</div>
            <div className="specimen-joints" aria-label="Expected positions">{["01","02","03","04","05","06"].map(joint => <div key={joint} className={`${joint==="05" ? "spec-open" : joint==="04" ? "spec-merged" : ""}`}><b>{joint}</b>{joint==="05" && phase===3 && <small>Open</small>}{joint==="04" && phase>=2 && <small>2 records</small>}</div>)}</div>
            <div className="specimen-axis">Expected joint positions</div>
          </div>
          <div className="specimen-bottom"><span>{phase < 2 ? "6 OK records" : "E04 + E05 → 04"}</span><strong>{phase === 3 ? "05 · No matching record" : "Review in progress"}</strong></div>
          {!standalone && <i className="case-progress" aria-hidden="true" />}
        </div>
      </div>
    </div>
  </section>;
}

export function UseCaseRail() {
  const outer = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(desktopPin, () => {
      if (!rail.current || !pin.current) return;
      const railElement = rail.current;
      const track = gsap.to(railElement, {
        x: () => -(railElement.scrollWidth - railElement.clientWidth),
        ease: "none",
        scrollTrigger: {
          trigger: outer.current, pin: pin.current, start: "top 61px", end: "+=1320",
          scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: self => {
            const next = Math.round(self.progress * (useCases.length-1));
            if (activeRef.current !== next) { setActive(next); activeRef.current = next; }
          },
        },
      });
      trigger.current = track.scrollTrigger ?? null;
      pin.current.dataset.pinned = "true";
      Array.from(railElement.children).forEach(panel => {
        const photo = panel.querySelector(".case-photo img");
        if (!photo) return;
        gsap.fromTo(photo, { xPercent: -5, scale: 1.14 }, {
          xPercent: 4, scale: 1.04, ease: "none",
          scrollTrigger: { trigger: panel, start: "left right", end: "right left", containerAnimation: track, scrub: true },
        });
      });
      return () => {
        if (pin.current) delete pin.current.dataset.pinned;
        trigger.current = null;
        activeRef.current = 0;
        setActive(0);
      };
    });
    return () => mm.revert();
  }, []);

  function go(index: number) {
    const next = Math.max(0, Math.min(useCases.length-1, index));
    setActive(next);
    activeRef.current = next;
    if (trigger.current) jumpToScroll(trigger.current.start + (trigger.current.end - trigger.current.start) * next / (useCases.length-1) + 1);
    else rail.current?.children[next]?.scrollIntoView({ block:"start" });
  }

  return <section ref={outer} className="section use-case-section" id="use-cases" aria-labelledby="cases-title">
    <div className="case-pin" ref={pin}>
      <div className="wrap rail-head"><div><p className="eyebrow">Use cases</p><h2 id="cases-title">Start with the disruption you know.</h2></div><div className="rail-buttons"><button aria-label="Previous use case" disabled={active===0} onClick={() => go(active-1)}><ArrowLeft size={20} /></button><button aria-label="Next use case" disabled={active===useCases.length-1} onClick={() => go(active+1)}><ArrowRight size={20} /></button></div></div>
      <div className="wrap rail-window"><div ref={rail} className="case-rail">
        {useCases.map((item,index) => <article onFocusCapture={() => { if (trigger.current && activeRef.current !== index) go(index); }} className={`case-panel bg-${item.theme}`} key={item.slug}>
          <div className="case-text"><p className="eyebrow">{item.eyebrow}</p><h3>{item.name}</h3><p>{item.description}</p><ButtonLink variant="outline" href={`/solutions/${item.slug}/`}>{item.label}</ButtonLink></div>
          <div className="case-photo"><img src={item.art} alt={item.alt} loading="lazy" width={1536} height={1024} /></div>
        </article>)}
      </div></div>
      <div className="wrap rail-foot"><div role="group" aria-label="Choose use case">{useCases.map((item,index) => <button key={item.slug} aria-pressed={index===active} onClick={() => go(index)}>{item.name}</button>)}</div><span className="mono">0{active+1} / 03</span></div>
    </div>
  </section>;
}
