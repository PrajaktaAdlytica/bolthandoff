"use client";

import { useLayoutEffect, useRef, useState } from "react";
import "./aperture.css";

// The last frame is a window onto the 1536 × 1024 station photograph.
// Coordinates are in the photograph's original pixels, before object-fit.
const landscape = { width: 1152, height: 720, x: 896, y: 573 };
const portrait = { width: 1120, height: 1120 * 16 / 9, x: 976, y: 100 };

const pullbackAt = 4.45;
const markAt = 4.76;
const revealAt = 5.28;
const filmEnd = 7.2;
const glideEnd = 8.12;

function smoothStep(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

function cameraPath(video: HTMLVideoElement, photo: HTMLImageElement, mobile: boolean) {
  const crop = mobile ? portrait : landscape;
  const rect = photo.getBoundingClientRect();
  const scale = Math.max(rect.width / 1536, rect.height / 1024);
  const start = Math.max(innerWidth / crop.width, innerHeight / crop.height);
  const left = rect.left + (rect.width - 1536 * scale) * (mobile ? .96 : .67);
  const top = rect.top + (rect.height - 1024 * scale) * (mobile ? .65 : .64);
  const cover = Math.max(scale, innerWidth / crop.width, mobile ? 0 : innerHeight / crop.height);
  const halfWidth = (cover * crop.width - innerWidth) / 2;
  const halfHeight = (cover * crop.height - innerHeight) / 2;
  const centerX = left + crop.x * scale;
  const centerY = top + crop.y * scale;
  const dx = centerX - innerWidth / 2;
  const dy = centerY - innerHeight / 2;
  const offsetX = Math.max(-halfWidth, Math.min(halfWidth, dx)) - dx;
  const offsetY = mobile ? 0 : Math.max(-halfHeight, Math.min(halfHeight, dy)) - dy;
  const parentScale = rect.width / photo.offsetWidth;
  video.style.width = crop.width * start + "px";
  video.style.height = crop.height * start + "px";

  // Carry the same camera velocity through the final video frame. The film
  // and the photograph share a pivot at the centre of the rendered crop.
  function pose(time: number) {
    const overscan = 1 - smoothStep((time - filmEnd) / (glideEnd - filmEnd));
    const drift = 1 - smoothStep((time - 5.96) / (glideEnd - 5.96));
    return {
      zoom: 1 + (cover / scale - 1) * overscan + .18 * drift,
      x: offsetX * overscan,
      y: offsetY * overscan,
    };
  }

  function move(time: number) {
    const progress = smoothStep((time - pullbackAt) / (filmEnd - pullbackAt));
    const camera = pose(time);
    const zoom = 1 + progress * (camera.zoom * scale / start - 1);
    const x = (dx + camera.x) * progress;
    const y = (dy + camera.y) * progress;
    video.style.transform = `translate3d(${x}px,${y}px,0) scale(${zoom})`;
  }

  function glide(time: number) {
    const { zoom, x, y } = pose(time);
    photo.style.transformOrigin = `${(centerX - rect.left) / parentScale}px ${(centerY - rect.top) / parentScale}px`;
    photo.style.transform = `translate3d(${x / parentScale}px,${y / parentScale}px,0) scale(${zoom})`;
  }

  return { move, glide };
}

export function Aperture() {
  const layer = useRef<HTMLDivElement>(null);
  const movie = useRef<HTMLVideoElement>(null);
  const [finished, setFinished] = useState(false);

  useLayoutEffect(() => {
    const screen = layer.current;
    const video = movie.current;
    const photo = document.querySelector<HTMLImageElement>(".station-camera img");
    if (!screen || !video || !photo) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const phone = matchMedia("(max-width: 767px) and (orientation: portrait)");
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const returning = navigation && (navigation.type === "back_forward" || new URL(navigation.name).pathname !== "/");
    if (motion.matches || location.hash || scrollY > 0 || returning ||
        document.body.dataset.aperturePlayed || getComputedStyle(screen).display === "none") {
      setFinished(true);
      return;
    }

    const listeners = new AbortController();
    const { signal } = listeners;
    let frame = 0;
    let watchdog = 0;
    let lastTime = -1;
    let path = cameraPath(video, photo, phone.matches);

    const photoStyle = photo.style;
    function stop() {
      listeners.abort();
      photoStyle.removeProperty("transform");
      photoStyle.removeProperty("transform-origin");
      cancelAnimationFrame(frame);
      clearTimeout(watchdog);
    }

    function finish() {
      if (signal.aborted) return;
      stop();
      document.body.dataset.aperturePlayed = "true";
      setFinished(true);
    }

    function guardPlayback() {
      clearTimeout(watchdog);
      watchdog = window.setTimeout(finish, 3200);
    }

    const align = () => {
      if (screen.dataset.phase === "landing") return finish();
      path = cameraPath(video, photo, phone.matches);
      path.move(video.currentTime);
    };
    const draw = () => {
      const time = video.currentTime;
      if (time !== lastTime && !video.seeking) {
        if (time >= pullbackAt) {
          if (lastTime < pullbackAt) align();
          else path.move(time);
        }
        if (time >= markAt && lastTime < markAt) screen.dataset.phase = "mark";
        if (time >= revealAt && lastTime < revealAt) screen.dataset.phase = "reveal";
        lastTime = time;
      }
      frame = requestAnimationFrame(draw);
    };

    const land = () => {
      cancelAnimationFrame(frame);
      clearTimeout(watchdog);
      const end = video.duration;
      path.move(end);
      path.glide(end);
      screen.dataset.phase = "landing";
      const started = performance.now();
      const glide = (now: number) => {
        const time = end + (now - started) / 1000;
        if (time >= glideEnd) return finish();
        path.move(time);
        path.glide(time);
        frame = requestAnimationFrame(glide);
      };
      frame = requestAnimationFrame(glide);
    };

    const skip = (event: Event) => {
      if (screen.dataset.phase === "landing" && event.type === "pointerdown") return;
      finish();
    };
    for (const event of ["pointerdown", "wheel", "keydown", "scroll", "focusin", "pagehide"]) {
      window.addEventListener(event, skip, { signal, passive: true });
    }
    window.addEventListener("resize", align, { signal });
    phone.addEventListener("change", finish, { signal });
    motion.addEventListener("change", finish, { signal });
    video.addEventListener("ended", land, { signal });
    video.addEventListener("error", finish, { signal });
    video.addEventListener("timeupdate", guardPlayback, { signal });
    video.addEventListener("playing", () => {
      screen.dataset.playing = "true";
      guardPlayback();
    }, { signal });
    video.muted = true;
    video.src = phone.matches ? "/art/aperture-mobile.mp4" : "/art/aperture.mp4";
    void video.play().catch(finish);
    guardPlayback();
    draw();

    return () => {
      stop();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [finished]);

  if (finished) return null;
  return <div className="aperture" ref={layer} aria-hidden="true">
    <video ref={movie} muted playsInline disablePictureInPicture tabIndex={-1} />
  </div>;
}
