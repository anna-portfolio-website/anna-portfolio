"use client";

import { useEffect, useRef } from "react";

type LoopVideoProps = {
  src: string;
  label?: string;
  /** Still shown before the video starts, and instead of it when the visitor prefers reduced motion. */
  poster?: string;
  className?: string;
};

/**
 * Silent loop (replaces the old animated GIFs). Fills its positioned parent.
 * Nothing is downloaded until the video comes near the screen; it pauses when it leaves,
 * and stays still for visitors who ask for reduced motion.
 */
export default function LoopVideo({ src, label, poster, className = "object-cover" }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let visible = false;
    const sync = () => {
      if (visible && !reduceMotion.matches) {
        if (!video.getAttribute("src")) video.src = src;
        video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(video);
    reduceMotion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      reduceMotion.removeEventListener("change", sync);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      aria-label={label}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
}
