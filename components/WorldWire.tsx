"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "@/app/(site)/providers";
import { landDots, project } from "@/lib/world-dots";

// The background of the public site: a dotted map of the world, with news
// spreading across it. A story breaks in one city, a ripple lights the map
// around it, and thin gold lines carry it to other cities, some of which pass
// it on.
//
// The dots are a small picture (public/world-dots.svg) that every device
// gets. The movement is a canvas on top, only on wide screens and only when
// the reader hasn't asked for less motion or data. Between stories nothing is
// drawn at all.

type Point = [number, number];

const CITY = {
  islamabad: project(33.7, 73.0),
  karachi: project(24.9, 67.0),
  lahore: project(31.5, 74.3),
  london: project(51.5, -0.1),
  paris: project(48.9, 2.4),
  newYork: project(40.7, -74.0),
  toronto: project(43.7, -79.4),
  mexicoCity: project(19.4, -99.1),
  saoPaulo: project(-23.6, -46.6),
  lagos: project(6.5, 3.4),
  nairobi: project(-1.3, 36.8),
  johannesburg: project(-26.2, 28.0),
  cairo: project(30.0, 31.2),
  istanbul: project(41.0, 28.9),
  moscow: project(55.8, 37.6),
  riyadh: project(24.7, 46.7),
  dubai: project(25.2, 55.3),
  delhi: project(28.6, 77.2),
  dhaka: project(23.8, 90.4),
  singapore: project(1.35, 103.8),
  jakarta: project(-6.2, 106.8),
  beijing: project(39.9, 116.4),
  tokyo: project(35.7, 139.7),
  sydney: project(-33.9, 151.2),
} satisfies Record<string, Point>;
type City = keyof typeof CITY;

/** Each story: where it breaks, where it travels, and who passes it on. */
const STORIES: { from: City; to: [City, City?][] }[] = [
  { from: "islamabad", to: [["dubai", "nairobi"], ["istanbul"], ["london", "newYork"], ["beijing", "tokyo"], ["singapore", "sydney"]] },
  { from: "karachi", to: [["riyadh", "cairo"], ["dubai"], ["johannesburg"], ["jakarta"], ["paris", "saoPaulo"]] },
  { from: "newYork", to: [["toronto"], ["mexicoCity"], ["london", "islamabad"], ["lagos"], ["saoPaulo"]] },
  { from: "lahore", to: [["delhi", "dhaka"], ["moscow"], ["istanbul", "paris"], ["beijing"], ["london", "toronto"]] },
  { from: "tokyo", to: [["beijing"], ["sydney"], ["singapore", "karachi"], ["moscow", "istanbul"]] },
];

const REST = 1800; // quiet time between stories, in ms
const GOLD = { light: "176, 122, 10", dark: "242, 181, 58" };
const HEAD = { light: "120, 82, 0", dark: "255, 236, 196" };

interface Wave { at: Point; start: number; life: number; reach: number; power: number }
interface Wire { a: Point; b: Point; bend: Point; start: number; life: number }

const dist = (a: Point, b: Point, ratio: number) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / ratio);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 2.6);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Works out when every ripple and line of one story happens. */
function plan(index: number, ratio: number) {
  const story = STORIES[index % STORIES.length];
  const waves: Wave[] = [{ at: CITY[story.from], start: 0, life: 4200, reach: 0.36, power: 1 }];
  const wires: Wire[] = [];
  const send = (from: City, to: City, start: number) => {
    const a = CITY[from];
    const b = CITY[to];
    const d = dist(a, b, ratio);
    const life = 900 + d * 3600;
    // Lines arch towards the top of the map, longer ones higher.
    wires.push({ a, b, bend: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (0.05 + d * 0.42)], start, life });
    waves.push({ at: b, start: start + life * 0.97, life: 1900, reach: 0.055, power: 0.9 });
    return start + life;
  };
  story.to.forEach(([city, next], i) => {
    const landed = send(story.from, city, 500 + i * 260);
    if (next) send(city, next, landed + 250);
  });
  const end = Math.max(...waves.map((w) => w.start + w.life), ...wires.map((w) => w.start + w.life + 1500));
  return { waves, wires, end };
}

export default function WorldWire() {
  const path = usePathname() || "/";
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Stories are for reading: the map stays, but nothing moves behind them.
  const isStory = /^\/(news|articles)\/[^/]+/.test(path);
  const loud = path === "/" || path === "/about" || path === "/tools";

  useEffect(() => {
    if (isStory) return;
    const canvas = canvasRef.current;
    const sheet = sheetRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !sheet || !ctx) return;

    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

    let dots: Float32Array | null = null;
    let box = { x: 0, y: 0, w: 0, h: 0 };
    let ratio = 2.2557;
    let frame = 0;
    let timer = 0;
    let index = 0;
    let clock = 0; // ms into the current story
    let last = 0;
    let current = plan(0, ratio);
    let running = false;

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = sheet.getBoundingClientRect();
      box = { x: r.left, y: r.top, w: r.width, h: r.height };
      ratio = r.width / r.height;
    };

    const draw = () => {
      const { x, y, w, h } = box;
      const gold = GOLD[themeRef.current];
      const head = HEAD[themeRef.current];
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dots lit by the edge of each ripple, drawn in a few brightness steps.
      const steps: Path2D[] = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const size = w / 168;
      for (const wave of current.waves) {
        const t = (clock - wave.start) / wave.life;
        if (t <= 0 || t >= 1 || !dots) continue;
        const radius = easeOut(t) * wave.reach;
        const band = 0.012 + radius * 0.2;
        const fade = Math.pow(1 - t, 1.2) * wave.power;
        for (let i = 0; i < dots.length; i += 2) {
          const dx = dots[i] - wave.at[0];
          if (dx > radius + band || dx < -radius - band) continue;
          const dy = (dots[i + 1] - wave.at[1]) / ratio;
          const off = Math.hypot(dx, dy) - radius;
          if (off > band * 0.35 || off < -band) continue;
          const lit = fade * (off > 0 ? 1 - off / (band * 0.35) : 1 + off / band);
          if (lit < 0.06) continue;
          const px = x + dots[i] * w;
          const py = y + dots[i + 1] * h;
          const p = steps[Math.min(3, Math.floor(lit * 4))];
          const r = size * (0.2 + lit * 0.14);
          p.moveTo(px + r, py);
          p.arc(px, py, r, 0, 6.283);
        }
      }
      steps.forEach((p, i) => {
        ctx.fillStyle = `rgba(${gold}, ${0.22 + i * 0.24})`;
        ctx.fill(p);
      });

      // Lines: a faint thread stays behind the bright moving head.
      ctx.lineCap = "round";
      for (const wire of current.wires) {
        const t = (clock - wire.start) / wire.life;
        if (t <= 0) continue;
        const after = clock - wire.start - wire.life;
        const fade = after > 0 ? 1 - after / 1500 : 1;
        if (fade <= 0) continue;
        const reach = easeInOut(Math.min(1, t));
        const at = (u: number): Point => {
          const v = 1 - u;
          return [
            x + (v * v * wire.a[0] + 2 * v * u * wire.bend[0] + u * u * wire.b[0]) * w,
            y + (v * v * wire.a[1] + 2 * v * u * wire.bend[1] + u * u * wire.b[1]) * h,
          ];
        };
        const parts = 36;
        const tail = 0.42;
        let prev = at(0);
        for (let i = 1; i <= parts; i++) {
          const u = (i / parts) * reach;
          const next = at(u);
          const glow = after > 0 ? 0 : Math.max(0, 1 - (reach - u) / tail);
          ctx.strokeStyle = `rgba(${gold}, ${(0.2 + glow * glow * 0.65) * fade})`;
          ctx.lineWidth = 1 + glow * 0.8;
          ctx.beginPath();
          ctx.moveTo(prev[0], prev[1]);
          ctx.lineTo(next[0], next[1]);
          ctx.stroke();
          prev = next;
        }
        if (after <= 0) {
          const g = ctx.createRadialGradient(prev[0], prev[1], 0, prev[0], prev[1], 11);
          g.addColorStop(0, `rgba(${gold}, 0.55)`);
          g.addColorStop(1, `rgba(${gold}, 0)`);
          ctx.fillStyle = g;
          ctx.fillRect(prev[0] - 11, prev[1] - 11, 22, 22);
          ctx.fillStyle = `rgb(${head})`;
          ctx.beginPath();
          ctx.arc(prev[0], prev[1], 1.9, 0, 6.283);
          ctx.fill();
        }
      }

      // Cities: a solid point with a thin ring opening around it.
      for (const wave of current.waves) {
        const age = clock - wave.start;
        if (age <= 0 || age >= wave.life + 600) continue;
        const show = Math.min(1, age / 200) * Math.min(1, (wave.life + 600 - age) / 700);
        const px = x + wave.at[0] * w;
        const py = y + wave.at[1] * h;
        const t = (age % 1500) / 1500;
        ctx.strokeStyle = `rgba(${gold}, ${(1 - t) * 0.75 * show})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, 3 + easeOut(t) * (wave.reach > 0.1 ? 26 : 13), 0, 6.283);
        ctx.stroke();
        ctx.fillStyle = `rgba(${gold}, ${show})`;
        ctx.beginPath();
        ctx.arc(px, py, wave.reach > 0.1 ? 3.6 : 2.4, 0, 6.283);
        ctx.fill();
      }
    };

    // About 30 frames a second: smooth at this speed, half the work.
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const passed = now - last;
      if (passed < 30) return;
      last = now;
      clock += Math.min(passed, 80);
      if (clock >= current.end) {
        cancelAnimationFrame(frame);
        frame = 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        index += 1;
        current = plan(index, ratio);
        clock = 0;
        timer = window.setTimeout(play, REST);
        return;
      }
      draw();
    };
    const play = () => {
      if (frame || !running) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const pause = () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      frame = 0;
    };
    const update = () => {
      const on = wide.matches && !calm.matches && !saveData && !document.hidden;
      if (on === running) return;
      running = on;
      if (on) {
        dots ??= landDots();
        measure();
        play();
      } else {
        pause();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    const onResize = () => {
      if (!running) return;
      measure();
      if (frame) draw();
    };

    // Wait until the page has loaded and the browser is free.
    let cancelled = false;
    const begin = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      const go = () => !cancelled && update();
      if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 3000 });
      else window.setTimeout(go, 800);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", update);
    wide.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => {
      cancelled = true;
      running = false;
      pause();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      window.removeEventListener("load", begin);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", update);
      wide.removeEventListener("change", update);
      calm.removeEventListener("change", update);
    };
  }, [isStory]);

  // Full strength behind a page's opening, quieter once the reader is into the text.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const set = () => {
      const level = loud && window.scrollY < window.innerHeight * 0.45 ? "full" : "quiet";
      if (map.dataset.level !== level) map.dataset.level = level;
    };
    set();
    window.addEventListener("scroll", set, { passive: true });
    return () => window.removeEventListener("scroll", set);
  }, [loud]);

  return (
    <div ref={mapRef} className="world-map" data-level={loud ? "full" : "quiet"} aria-hidden="true">
      <div ref={sheetRef} className="world-map__sheet" />
      <canvas ref={canvasRef} />
    </div>
  );
}
