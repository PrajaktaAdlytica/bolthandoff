"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger, CustomEase);
const entryEase = CustomEase.create("cinemaEntry", "0.16,1,0.3,1");
type ScrollRequest = number | { position: number; behavior: "smooth" };

export function jumpToScroll(position: number, behavior: "instant" | "smooth" = "instant") {
  const detail: ScrollRequest = behavior === "instant" ? position : { position, behavior };
  const request = new CustomEvent<ScrollRequest>("bolt:jump", { cancelable: true, detail });
  if (window.dispatchEvent(request)) window.scrollTo({ top: position, behavior });
}

export function ScrollMotion() {
  const route = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();
    const progress = document.querySelector<HTMLElement>(".reading-progress span");
    function setProgress() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    }

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(element => {
        if (element.matches(".evidence-intro .evidence-file")) return;
        if (element.getBoundingClientRect().top < innerHeight * 0.96) return;
        gsap.from(element, {
          y: 26, autoAlpha: 0.05, duration: 0.75, ease: "power2.out",
          clearProps: "opacity,visibility,transform",
          scrollTrigger: { trigger: element, start: "top 91%", once: true },
        });
      });

      gsap.utils.toArray<Element>("[data-sculpt]").forEach((element, index) => {
        gsap.fromTo(element, { y: -24, rotation: -9 }, {
          y: 45, rotation: 17 + index * 6, ease: "none", transformOrigin: "center",
          scrollTrigger: { trigger: element.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.5 },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach(element => {
        gsap.fromTo(element, { yPercent: -4 }, {
          yPercent: 6, ease: "none",
          scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: 0.45 },
        });
      });
    });

    mm.add("(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: false, lerp: 0.115, smoothWheel: true, syncTouch: false, anchors: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      const jump = (event: Event) => {
        const request = event as CustomEvent<ScrollRequest>;
        request.preventDefault();
        if (typeof request.detail === "number") {
          lenis.scrollTo(request.detail, { immediate: true, force: true });
          ScrollTrigger.update();
        } else {
          lenis.scrollTo(request.detail.position, { duration: 1.35, easing: entryEase, force: true });
        }
      };
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      window.addEventListener("bolt:jump", jump);
      return () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("bolt:jump", jump);
        lenis.destroy();
      };
    });

    window.addEventListener("scroll", setProgress, { passive: true });
    setProgress();
    let active = true;
    document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh(); });
    const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      active = false;
      cancelAnimationFrame(refresh);
      window.removeEventListener("scroll", setProgress);
      mm.revert();
    };
  }, [route]);

  return null;
}
