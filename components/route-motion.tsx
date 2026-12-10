"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function RouteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.querySelector(".cinema-page");
    if (!root) return;
    const scope = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    gsap.registerPlugin(ScrollTrigger);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = scope("[data-route-stage]")[0];
      const camera = stage.querySelector(".route-camera");
      const shot = stage.querySelector<HTMLElement>(".route-stage-light");
      const evidence = stage.querySelector(".route-evidence");
      const layers = stage.querySelectorAll("[data-shot-card]");
      const isStack = stage.matches(".stage-intake,.stage-drift");
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(scope("[data-route-entry]"), { y: 17, opacity: 0.46, duration: 0.76, stagger: 0.085, clearProps: "opacity,transform" }, 0)
        .from(camera, { scale: 1.16, duration: 1.34 }, 0)
        .from(shot, { xPercent: -56, opacity: 0.4, duration: 1.1 }, 0.13);
      if (layers.length) intro.from(layers, {
        x: (index: number) => isStack ? (index % 2 ? 38 : -23) : 0,
        y: 22, rotateX: 12, opacity: 0.32, duration: 0.83, stagger: 0.12, clearProps: "opacity,transform",
      }, 0.28);
      const dolly = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: stage, start: "top 22%", end: "bottom top", scrub: true },
      });
      dolly.to(camera, { yPercent: 5, xPercent: isStack ? 1.75 : 0 }, 0);
      if (layers.length) dolly.to(evidence, { y: -20 }, 0);

      scope("[data-route-track]").forEach(track => {
        const items = track.querySelectorAll("[data-route-item]");
        gsap.fromTo(track, { "--route-draw": 0.04 }, {
          "--route-draw": 1,
          ease: "none",
          scrollTrigger: { trigger: track, start: "top 90%", end: "center 48%", scrub: true },
        });
        if (items.length) {
          gsap.fromTo(items, { y: 12, opacity: 0.72 }, {
            y: 0, opacity: 1, stagger: 0.11, ease: "none",
            scrollTrigger: { trigger: track, start: "top 92%", end: "center 43%", scrub: true },
          });
        }
      });

      scope("[data-route-capture]").forEach(capture => {
        gsap.fromTo(capture, { scale: 0.93, y: 20, rotateX: 4 }, {
          scale: 1, y: 0, rotateX: 0, ease: "none",
          scrollTrigger: { trigger: capture, start: "top 97%", end: "center 55%", scrub: true },
        });
      });
    });

    const refresh = requestAnimationFrame(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
    return () => { cancelAnimationFrame(refresh); mm.revert(); };
  }, [pathname]);

  return null;
}
