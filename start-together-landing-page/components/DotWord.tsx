"use client";

import { useEffect, useRef } from "react";
import { reducedMotion } from "./useVisible";

type Dot = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; r: number };

/** Words made of dots that scatter, regroup and dodge the pointer. Decorative: give the text separately. */
export default function DotWord({ words, className, density = 21 }: { words: string[]; className: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = words.join("|");

  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext("2d")!;
    const list = key.split("|");
    const still = reducedMotion();
    const color = getComputedStyle(canvas).color;
    const mouse = { x: -999, y: -999 };
    let dots: Dot[] = [];
    let index = still ? list.length - 1 : 0;
    let width = 0, height = 0, gap = 6, frame = 0, onScreen = false, dead = false;

    const targets = (word: string) => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--display") || "sans-serif";
      const t = document.createElement("canvas");
      t.width = Math.ceil(width); t.height = Math.ceil(height);
      const g = t.getContext("2d", { willReadFrequently: true })!;
      let size = height * 0.56;
      const font = () => { g.font = `800 ${size}px ${family}`; g.letterSpacing = `${-size * 0.02}px`; };
      font();
      size *= Math.min(1, (width * 0.94) / g.measureText(word).width);
      font();
      gap = Math.max(3.2, size / density);
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(word, width / 2, height * 0.47);
      const data = g.getImageData(0, 0, t.width, t.height).data;
      const out: [number, number][] = [];
      for (let y = gap / 2; y < t.height; y += gap)
        for (let x = gap / 2; x < t.width; x += gap)
          if (data[(Math.floor(y) * t.width + Math.floor(x)) * 4 + 3] > 120) out.push([x, y]);
      return out;
    };

    const show = (burst: boolean) => {
      const goal = targets(list[index]);
      const old = dots;
      dots = goal.map(([tx, ty], i) => {
        const from = old.length ? old[Math.floor((i / goal.length) * old.length)] : { x: Math.random() * width, y: Math.random() * height, vx: 0, vy: 0 };
        const kick = burst ? 9 : 0;
        return still
          ? { x: tx, y: ty, vx: 0, vy: 0, tx, ty, r: gap * 0.41 }
          : { x: from.x, y: from.y, vx: from.vx + (Math.random() - 0.5) * kick, vy: from.vy + (Math.random() - 0.5) * kick, tx, ty, r: gap * 0.41 };
      });
    };

    const draw = () => {
      c.clearRect(0, 0, width, height);
      c.fillStyle = color;
      c.beginPath();
      for (const d of dots) {
        if (!still) {
          const mx = d.x - mouse.x, my = d.y - mouse.y, q = mx * mx + my * my, reach = 70;
          if (q < reach * reach) { const f = (1 - Math.sqrt(q) / reach) * 2.4, m = Math.sqrt(q) || 1; d.vx += (mx / m) * f; d.vy += (my / m) * f; }
          d.vx = (d.vx + (d.tx - d.x) * 0.045) * 0.8;
          d.vy = (d.vy + (d.ty - d.y) * 0.045) * 0.8;
          d.x += d.vx; d.y += d.vy;
        }
        c.moveTo(d.x + d.r, d.y);
        c.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      }
      c.fill();
    };
    const loop = () => { draw(); frame = onScreen && !still ? requestAnimationFrame(loop) : 0; };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      if (dead || !box.width) return;
      const dpr = Math.min(devicePixelRatio, 2);
      width = box.width; height = box.height;
      canvas.width = width * dpr; canvas.height = height * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      show(false);
      draw();
    };

    const family = getComputedStyle(document.documentElement).getPropertyValue("--display") || "sans-serif";
    const sizes = new ResizeObserver(resize);
    document.fonts.load(`800 40px ${family}`).catch(() => {}).then(() => { if (!dead) sizes.observe(canvas); });
    const seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen && !frame) loop(); });
    seen.observe(canvas);
    const timer = still || list.length < 2 ? 0 : window.setInterval(() => {
      if (onScreen && width) { index = (index + 1) % list.length; show(true); }
    }, 2800);
    const move = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };
    addEventListener("pointermove", move, { passive: true });

    return () => {
      dead = true;
      cancelAnimationFrame(frame); clearInterval(timer);
      sizes.disconnect(); seen.disconnect();
      removeEventListener("pointermove", move);
    };
  }, [key, density]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
