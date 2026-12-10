"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ArrowRight, Crosshair } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { createFixture } from "./fixture-model";
import { jumpToScroll } from "./motion";

const views = [
  { name: "The fixture", image: "fixture", title: "Six expected positions", description: "Both controllers report OK events against this six-position fixture.", progress: 0 },
  { name: "The overlap", image: "overlap", title: "Two records converge", description: "E04 and E05, recorded on either side of the restart, point to position 04.", progress: 0.50 },
  { name: "The gap", image: "gap", title: "Position 05 stays open", description: "The available records leave position 05 without a supported completion.", progress: 1 },
] as const;

type FixtureView = ReturnType<typeof createFixture>;
const motionQuery = "(prefers-reduced-motion: no-preference)";
const desktopQuery = "(min-width: 1060px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)";

export function FixtureInspection() {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const markers = useRef<Array<HTMLSpanElement | null>>([]);
  const selectView = useRef<(index: number) => void>(undefined);
  const [active, setActive] = useState(0);
  const [renderMode, setRenderMode] = useState("poster");

  useEffect(() => {
    if (!section.current || !frame.current || !canvas.current) return;
    const host = section.current;
    const stage = frame.current;
    const surface = canvas.current;
    const media = gsap.matchMedia();
    let view: FixtureView;
    let index = 0;
    let manualAt: number | undefined;
    let tween: gsap.core.Tween | undefined;
    let pin: ScrollTrigger | undefined;
    const position = { value: 0 };
    gsap.registerPlugin(ScrollTrigger);

    function render(progress: number) {
      position.value = progress;
      stage.style.setProperty("--inspection-progress", String(progress));
      view?.set(progress);
    }
    function updateView(next: number) {
      if (index === next) return;
      index = next;
      setActive(next);
    }
    selectView.current = (next) => {
      if (pin?.isActive) {
        const scroll = pin.scroll();
        jumpToScroll(scroll);
        manualAt = scroll;
      }
      updateView(next);
      tween?.kill();
      const target = views[next].progress;
      if (!view) render(target);
      else tween = gsap.to(position, {
        value: target,
        duration: 0.86,
        ease: "power2.inOut",
        onUpdate: () => render(position.value),
      });
    };

    media.add(motionQuery, () => {
      let live = true;
      let requested = false;
      let onScreen = false;
      let firstFrame = 0;
      function release() {
        view?.dispose();
        view = undefined;
        cancelAnimationFrame(firstFrame);
        setRenderMode("poster");
      }
      const visibility = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        view?.show(onScreen);
      });
      const preload = new IntersectionObserver(([entry]) => {
        if (requested || !entry.isIntersecting) return;
        requested = true;
        void import("./fixture-model").then(({ createFixture }) => {
          if (!live) return;
          view = createFixture(surface, markers.current, release);
          if (!view) return;
          view.set(position.value);
          firstFrame = requestAnimationFrame(() => {
            if (!live || !view) return;
            view.show(onScreen);
            setRenderMode("live");
          });
        }).catch(release);
      }, { rootMargin: "480px 0px" });
      visibility.observe(stage);
      preload.observe(stage);
      return () => {
        live = false;
        visibility.disconnect();
        preload.disconnect();
        release();
      };
    });

    media.add(desktopQuery, () => {
      pin = ScrollTrigger.create({
        trigger: host,
        pin: stage,
        start: "top 70px",
        end: () => `+=${Math.round(window.innerHeight * 0.91)}`,
        anticipatePin: 1,
        onUpdate: (trigger) => {
          if (manualAt !== undefined && Math.abs(trigger.scroll() - manualAt) < 15) return;
          manualAt = undefined;
          tween?.kill();
          const progress = trigger.progress;
          updateView(progress < 0.25 ? 0 : progress < 0.71 ? 1 : 2);
          render(progress);
        },
      });
      return () => { pin = undefined; manualAt = undefined; };
    });
    const refresh = requestAnimationFrame(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
    let linkFrame = 0;
    let mounted = true;
    function openChapter() {
      if (window.location.hash !== "#fixture-inspection") return;
      void document.fonts.ready.then(() => {
        if (!mounted) return;
        linkFrame = requestAnimationFrame(() => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          jumpToScroll(Math.round(host.getBoundingClientRect().top + window.scrollY - 70));
        });
      });
    }
    if (document.readyState === "complete") openChapter();
    else window.addEventListener("load", openChapter, { once: true });
    return () => {
      mounted = false;
      cancelAnimationFrame(refresh);
      cancelAnimationFrame(linkFrame);
      window.removeEventListener("load", openChapter);
      tween?.kill();
      selectView.current = undefined;
      media.revert();
    };
  }, []);

  const beat = views[active];
  return <section id="fixture-inspection" className="fixture-inspection" aria-labelledby="fixture-inspection-title" ref={section} data-renderer={renderMode} data-view={active}>
    <div className="fixture-frame" ref={frame}>
      <div className="fixture-layout">
        <div className="fixture-copy">
          <p className="eyebrow fixture-kicker"><Crosshair size={16} aria-hidden /> Interactive case study <span>BH–104</span></p>
          <h2 id="fixture-inspection-title">The missing<br /> position.</h2>
          <p className="fixture-intro">See how two controller records land on the same joint after a restart.</p>
          <div className="fixture-steps" role="group" aria-label="Fixture inspection views">
            {views.map((item, i) => <button type="button" key={item.name} aria-pressed={i === active} aria-controls="fixture-inspection-caption" onClick={() => selectView.current?.(i)}>
              <span aria-hidden>0{i + 1}</span><strong>{item.name}</strong><ArrowDownRight size={16} aria-hidden />
            </button>)}
          </div>
          <Link href="/demo/" className="text-link fixture-link">Open this case in the demo <ArrowRight size={17} aria-hidden /></Link>
        </div>
        <figure className="fixture-figure">
          <div className="fixture-viewport" aria-hidden="true">
            <div className="fixture-grid" />
            <div className="fixture-scale"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="fixture-plate-label"><i /> STATION 07 <span> / </span> BH–104</div>
            <div className="fixture-coordinate">06 POSITIONS<br />02 CONTROLLERS</div>
            <div className="fixture-model-area">
              <img className="fixture-poster" src={`/art/inspection-${beat.image}.webp`} width={862} height={519} loading="lazy" alt="" />
              <canvas className="fixture-canvas" ref={canvas} />
              <div className="fixture-projection">
                {[1, 2, 3, 4, 5, 6].map((number, i) => <span key={number} ref={el => { markers.current[i] = el; }} className={`fixture-number fixture-number-${number}`}>0{number}</span>)}
                <span ref={el => { markers.current[6] = el; }} className="fixture-event fixture-event-first">E04</span>
                <span ref={el => { markers.current[7] = el; }} className="fixture-event fixture-event-second">E05</span>
                <span ref={el => { markers.current[8] = el; }} className="fixture-gap">OPEN</span>
              </div>
            </div>
            <div className="fixture-model-meta"><span>DEMO · SIMULATED DATA</span><span className="fixture-live-label">{renderMode === "live" ? "LIVE 3D VIEW" : "FIXTURE VIEW"}</span></div>
          </div>
          <figcaption className="fixture-caption" id="fixture-inspection-caption">
            <Crosshair className="fixture-caption-mark" size={22} aria-hidden />
            <div className="fixture-caption-finding"><span className="visually-hidden">Demo · simulated data. </span><strong>{beat.title}</strong><p>{beat.description}</p></div>
            <div className="fixture-counter" aria-hidden="true"><b>0{active + 1}</b> / 03</div>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>;
}
