"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { jumpToScroll } from "@/components/motion";
import "./home-intro.css";

export function HomeIntro() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const skipped = useRef(false);
  const [showPlay, setShowPlay] = useState(false);
  const [finished, setFinished] = useState(false);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (hold.current) clearTimeout(hold.current); }, []);

  useEffect(() => {
    const intro = section.current;
    const film = video.current;
    if (!intro || !film) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let active = true;

    function updatePlayback() {
      if (!intro || !film) return;
      if (!visible || motion.matches || skipped.current || location.hash) {
        film.pause();
        return;
      }
      if (!film.ended) film.play().catch(error => {
        if (active && visible && !skipped.current && error.name === "NotAllowedError") setShowPlay(true);
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      updatePlayback();
    }, { threshold: 0.5 });
    observer.observe(intro);
    motion.addEventListener("change", updatePlayback);

    return () => {
      active = false;
      observer.disconnect();
      motion.removeEventListener("change", updatePlayback);
      film.pause();
    };
  }, []);

  function reachHero(moveFocus = false) {
    const hero = document.getElementById("home-hero");
    if (!hero) return;
    const navHeight = document.querySelector<HTMLElement>(".cinematic-header")?.offsetHeight ?? 0;
    const position = hero.getBoundingClientRect().top + window.scrollY - navHeight;
    if (moveFocus) hero.querySelector("h1")?.focus({ preventScroll: true });
    jumpToScroll(position, matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  }

  function skipIntro(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    skipped.current = true;
    video.current?.pause();
    reachHero(true);
  }

  function finishIntro() {
    setFinished(true);
    if (skipped.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.querySelector('.cinematic-header[data-menu-open="true"]')) return;
    hold.current = setTimeout(() => {
      if (!skipped.current && !document.querySelector('.cinematic-header[data-menu-open="true"]') && (section.current?.getBoundingClientRect().bottom ?? 0) >= window.innerHeight * 0.5) reachHero();
    }, 380);
  }

  return <section className="home-intro" aria-label="BoltHandoff introduction" ref={section}>
    <div className="home-intro-film" data-finished={finished}>
      <video
        src="/media/dusk-transfer.mp4"
        poster="/media/dusk-opening.png"
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        ref={video}
        onPlaying={() => setShowPlay(false)}
        onEnded={finishIntro}
        onError={finishIntro}
      />
      <img className="home-intro-end" src="/media/dusk-closing.png" alt="" width={1672} height={941} />
    </div>
    <div className="home-intro-actions">
      {showPlay && <button type="button" onClick={() => { void video.current?.play().catch(() => setShowPlay(false)); }}>Play intro</button>}
      <a href="#home-hero" onClick={skipIntro}>Skip intro <span aria-hidden="true">↓</span></a>
    </div>
  </section>;
}
