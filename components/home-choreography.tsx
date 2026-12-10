"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

const motion = "(prefers-reduced-motion: no-preference)";
const wide = "(min-width: 1000px) and (min-height: 710px) and (prefers-reduced-motion: no-preference)";

export function HomeChoreography() {
  useEffect(() => {
    const root = document.getElementById("home-chapters");
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const select = gsap.utils.selector(root);

    function follow(target: string, start = "top 85%", end = "center 57%") {
      return gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: select(target)[0], start, end, scrub: true },
      });
    }

    media.add(motion, () => {
      const files = select(".evidence-intro .evidence-file");
      follow(".evidence-intro", "top 100%", "bottom 65%")
        .fromTo(files[0], { x: -23, y: -10, rotation: -4, opacity: 0.63 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.70 }, 0)
        .fromTo(files[1], { x: 25, y: 12, rotation: 4, opacity: 0.63 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.70 }, 0)
        .fromTo(select(".record-ribbon"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
        .fromTo(select(".evidence-intro .restart-circle"), { scale: 0.77 }, { scale: 1, duration: 0.35 }, 0.55);

      follow(".products-section", "top 92%", "center 51%")
        .fromTo(select(".product-calibration"), { y: -24, opacity: 0.30 }, { y: 36, opacity: 0.68, duration: 1 }, 0);

      follow(".product-grid .product-intake", "top 90%", "center 64%")
        .fromTo(select(".product-grid .art-intake .file-slip:first-of-type"), { x: -13 }, { x: 0, duration: 0.52 }, 0)
        .fromTo(select(".product-grid .art-intake .file-slip.shift"), { x: 27 }, { x: 0, duration: 0.52 }, 0)
        .fromTo(select(".product-grid .art-out"), { y: 8, opacity: 0.52 }, { y: 0, opacity: 1, duration: 0.39 }, 0.50);
      follow(".product-grid .product-sequence", "top 90%", "center 64%")
        .fromTo(select(".product-grid .two-links span"), { x: (i: number) => i === 0 ? -23 : 23, y: -5 },
          { x: 0, y: 0, duration: 0.65 }, 0)
        .fromTo(select(".product-grid .joint-match"), { scale: 0.81 }, { scale: 1, duration: 0.3 }, 0.65);
      follow(".product-grid .product-rework", "top 92%", "center 64%")
        .fromTo(select(".product-grid .art-rework .stamp"), { scale: 1.26, rotation: 18, opacity: 0.35 },
          { scale: 1, rotation: 0, opacity: 1, duration: 0.60 }, 0)
        .fromTo(select(".product-grid .art-rework .paper-rule"), { scaleX: 0.1 }, { scaleX: 1, duration: 0.52 }, 0.44);
      follow(".product-grid .product-drift", "top 92%", "center 64%")
        .fromTo(select(".product-grid .drift-grid > *"), { opacity: 0.50, y: 4 }, { opacity: 1, y: 0, stagger: 0.07 }, 0);

      follow(".platform-routing", "top 88%", "center 52%")
        .fromTo(select(".platform-bus"), { scaleX: 0 }, { scaleX: 1, duration: 0.80 }, 0)
        .fromTo(select(".platform-routing .flow-shape"), { scale: 0.76, y: 9 },
          { scale: 1, y: 0, duration: 0.38, stagger: 0.13 }, 0.22)
        .fromTo(select(".platform-routing .flow-arrow"), { opacity: 0.2, x: -8 },
          { opacity: 1, x: 0, stagger: 0.11, duration: 0.43 }, 0.36);

      follow(".workbench-approach", "top 94%", "top 30%")
        .fromTo(select(".bench-outline"), { scale: 0.89, opacity: 0.8 }, { scale: 1.04, opacity: 0.15, duration: 1 }, 0)
        .fromTo(select(".workbench-approach .workbench"), { scale: 0.95, y: 16 }, { scale: 1, y: 0, duration: 0.85 }, 0.07);

      follow(".pilot-scene .scorecard", "top 91%", "center 52%")
        .fromTo(select(".pilot-overlay"), { y: -42, opacity: 0.14 }, { y: 28, opacity: 0.47, duration: 1 }, 0)
        .fromTo(select(".pilot-scene .score-line:not(.score-label)"), { x: -12, opacity: 0.52 },
          { x: 0, opacity: 1, duration: 0.43, stagger: 0.18 }, 0.19);

      follow(".review-prompt", "top 91%", "center 55%")
        .fromTo(select(".review-rule"), { scaleY: 0 }, { scaleY: 1, duration: 0.85 }, 0)
        .fromTo(select(".review-prompt > svg"), { rotation: -105, scale: 0.7 }, { rotation: 0, scale: 1, duration: 0.72 }, 0.09)
        .fromTo(select(".review-prompt p"), { x: 12, opacity: 0.62 }, { x: 0, opacity: 1, duration: 0.58 }, 0.37);

      follow(".trust-grid", "top 94%", "center 60%")
        .fromTo(select(".trust-thread"), { scaleX: 0 }, { scaleX: 1, duration: 0.82 }, 0)
        .fromTo(select(".trust-grid article > svg"), { scale: 0.67, y: 11 }, { scale: 1, y: 0, stagger: 0.15, duration: 0.44 }, 0.25);

      follow(".commerce-scene", "top 94%", "center 68%")
        .fromTo(select(".commercial-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, 0)
        .fromTo(select(".commerce-scene .price"), { y: 12, opacity: 0.55 }, { y: 0, opacity: 1, stagger: 0.14, duration: 0.48 }, 0.40);

      follow(".final-scene", "top bottom", "top 19%")
        .fromTo(select(".final-photo img"), { scale: 1.19, xPercent: -1.9, yPercent: -2.0 },
          { scale: 1.01, xPercent: 0, yPercent: 0, duration: 1 }, 0)
        .fromTo(select(".closing-iris"), { opacity: 0.18, xPercent: -14 }, { opacity: 0, xPercent: 18, duration: 0.85 }, 0.1);
    });

    media.add(wide, () => {
      const solution = select(".solution-sequence")[0];
      const scene = select(".solution-scene")[0];
      solution.classList.add("has-solution-pullback");
      const shot = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: solution,
          pin: scene,
          start: "top 70px",
          end: () => `+=${Math.round(window.innerHeight * 0.63)}`,
          scrub: true,
          anticipatePin: 1,
          refreshPriority: 1,
        },
      });
      shot
        .fromTo(select(".solution-camera"), { scale: 1.30, xPercent: 2.5, yPercent: -6 },
          { scale: 1.01, xPercent: 0, yPercent: 0, duration: 0.83, ease: "power1.out" }, 0)
        .fromTo(select(".solution-grid"), { opacity: 0, y: 16 }, { opacity: 0.8, y: 0, duration: 0.46 }, 0.2)
        .fromTo(select(".solution-optics"), { scale: 1.12, rotation: -12, opacity: 0.05 },
          { scale: 1, rotation: 0, opacity: 0.92, duration: 0.46 }, 0.36)
        .fromTo(select(".solution-register"), { x: 13, opacity: 0 }, { x: 0, opacity: 1, duration: 0.26 }, 0.70)
        .fromTo(select(".solution-equation strong"), { scale: 0.85 }, { scale: 1, duration: 0.18 }, 0.82);
      return () => solution.classList.remove("has-solution-pullback");
    });

    media.add("(max-width: 999px) and (prefers-reduced-motion: no-preference)", () => {
      follow(".solution-scene", "top 90%", "center 50%")
        .fromTo(select(".solution-camera"), { scale: 1.1 }, { scale: 1, duration: 1 }, 0)
        .fromTo(select(".solution-optics"), { opacity: 0.28 }, { opacity: 0.9, duration: 0.7 }, 0.24);
      select(".case-photo").forEach(photo => {
        gsap.fromTo(photo.querySelector("img"), { scale: 1.13 }, {
          scale: 1, ease: "none",
          scrollTrigger: { trigger: photo, start: "top bottom", end: "center 56%", scrub: true },
        });
      });
    });

    const refresh = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(refresh);
      media.revert();
    };
  }, []);
  return null;
}
