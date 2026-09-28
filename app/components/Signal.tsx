"use client";

import { useEffect, useRef } from "react";

// How the line behaves in each part of the page. It eases between these as you scroll.
export type SignalMood = "hero" | "flow" | "notetaker" | "voice" | "contact";

type Shape = {
  amplitude: number; // share of the half-width (or half-height) the wave may use
  frequency: number; // cycles across the canvas
  jitter: number; // high-frequency noise: messy speech before a vocabulary fixes it
  bursts: number; // how much the amplitude pulses, like syllables
  speed: number;
};

const SHAPES: Record<SignalMood, Shape> = {
  hero: { amplitude: 0.55, frequency: 2.2, jitter: 0.25, bursts: 0.9, speed: 1 },
  flow: { amplitude: 0.45, frequency: 3.0, jitter: 0.55, bursts: 0.35, speed: 0.8 },
  notetaker: { amplitude: 0.35, frequency: 1.6, jitter: 0.05, bursts: 0.15, speed: 0.6 },
  voice: { amplitude: 0.6, frequency: 2.6, jitter: 0.15, bursts: 1.0, speed: 1.2 },
  contact: { amplitude: 0.25, frequency: 1.2, jitter: 0.0, bursts: 0.1, speed: 0.4 },
};

export function Signal({ mood, vertical = false, className }: {
  mood: SignalMood;
  vertical?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef<Shape>(SHAPES[mood]);

  useEffect(() => {
    target.current = SHAPES[mood];
  }, [mood]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shape = { ...target.current };
    let frame = 0;
    let t = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = el.clientWidth * ratio;
      el.height = el.clientHeight * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const draw = () => {
      // Ease toward the current section's shape, so changes feel like the signal responding.
      for (const key of Object.keys(shape) as (keyof Shape)[]) {
        shape[key] += (target.current[key] - shape[key]) * 0.04;
      }
      const w = el.clientWidth;
      const h = el.clientHeight;
      const length = vertical ? h : w;
      const half = (vertical ? w : h) / 2;
      ctx.clearRect(0, 0, w, h);

      // Three strands: a bright core and two fainter echoes, amber into violet.
      const gradient = vertical
        ? ctx.createLinearGradient(0, 0, 0, h)
        : ctx.createLinearGradient(0, 0, w, 0);
      gradient.addColorStop(0, "rgba(255, 184, 107, 0.0)");
      gradient.addColorStop(0.2, "rgba(255, 184, 107, 0.9)");
      gradient.addColorStop(0.65, "rgba(160, 130, 255, 0.95)");
      gradient.addColorStop(1, "rgba(160, 130, 255, 0.0)");

      for (const [strand, alpha, offset] of [[0, 1, 0], [1, 0.35, 0.9], [2, 0.18, 1.8]] as const) {
        ctx.beginPath();
        for (let i = 0; i <= length; i += 2) {
          const x = i / length;
          const envelope = Math.sin(Math.PI * x); // quiet at both ends
          const syllables = 1 - shape.bursts * 0.5 * (1 + Math.sin(x * 23 + t * 2.1 + strand));
          const wave =
            Math.sin(x * Math.PI * 2 * shape.frequency + t * shape.speed + offset) +
            0.35 * Math.sin(x * Math.PI * 2 * shape.frequency * 2.3 - t * shape.speed * 1.4) +
            shape.jitter * 0.6 * Math.sin(x * 190 + t * 9 + strand * 2);
          const y = half + wave * half * shape.amplitude * envelope * syllables * 0.62;
          if (vertical) {
            if (i === 0) ctx.moveTo(y, i);
            else ctx.lineTo(y, i);
          } else if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.strokeStyle = gradient;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = strand === 0 ? 2 : 1.25;
        ctx.shadowColor = "rgba(160, 130, 255, 0.6)";
        ctx.shadowBlur = strand === 0 ? 12 : 0;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      t += 0.016;
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw();

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !still) frame = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [vertical]);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
