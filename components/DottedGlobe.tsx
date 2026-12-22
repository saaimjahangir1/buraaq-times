"use client";

import { useEffect, useRef } from "react";
import { globeDots, onSphere } from "@/lib/globe-dots";

// A turning globe with the continents drawn in dots, and news spreading over it:
// a city lights up, a ripple crosses the land around it, and gold lines rise off
// the surface to carry the story on. The same idea as the map behind the public
// site (components/WorldWire.tsx), on a sphere. It can be spun by dragging.
//
// Drawn on a plain canvas, so nothing extra is downloaded. It runs only while it
// is on screen, and is a still picture for readers who prefer less motion.

type Vec = [number, number, number];

const CITIES: Vec[] = [
  [33.7, 73.0], // Islamabad
  [24.9, 67.0], // Karachi
  [31.5, 74.3], // Lahore
  [51.5, -0.1], // London
  [48.9, 2.4], // Paris
  [40.4, -3.7], // Madrid
  [55.8, 37.6], // Moscow
  [41.0, 28.9], // Istanbul
  [30.0, 31.2], // Cairo
  [24.7, 46.7], // Riyadh
  [25.2, 55.3], // Dubai
  [6.5, 3.4], // Lagos
  [-1.3, 36.8], // Nairobi
  [-26.2, 28.0], // Johannesburg
  [28.6, 77.2], // Delhi
  [23.8, 90.4], // Dhaka
  [1.35, 103.8], // Singapore
  [-6.2, 106.8], // Jakarta
  [39.9, 116.4], // Beijing
  [37.6, 127.0], // Seoul
  [35.7, 139.7], // Tokyo
  [-33.9, 151.2], // Sydney
  [40.7, -74.0], // New York
  [43.7, -79.4], // Toronto
  [34.1, -118.2], // Los Angeles
  [19.4, -99.1], // Mexico City
  [4.7, -74.1], // Bogotá
  [-23.6, -46.6], // São Paulo
  [-34.6, -58.4], // Buenos Aires
].map(([lat, lon]) => onSphere(lat, lon));

const TURN = -0.085; // radians a second: the way the Earth turns
const TILT = 0.36; // looking down slightly from the north
const START = 1.42; // the longitude facing us at first (81°E), so Pakistan is in view
const GOLD = "242, 181, 58";

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const easeOut = (t: number) => 1 - Math.pow(1 - t, 2.4);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

interface Wave { at: Vec; start: number; life: number; reach: number }
interface Line { a: Vec; b: Vec; angle: number; start: number; life: number }

export default function DottedGlobe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    const dots = globeDots();
    let size = 0;
    let frame = 0;
    let last = 0;
    let clock = 0;
    let facing = START;
    let speed = TURN;
    let drag: { x: number; t: number } | null = null;
    let onScreen = false;
    let waves: Wave[] = [];
    let lines: Line[] = [];
    let nextStory = 700;
    let lastFrom = -1;
    let told = 0;

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** How directly a place faces us, from 1 (straight on) to -1 (behind), after `later` seconds. */
    const depth = (p: Vec, later = 0) => {
      const f = facing + speed * later;
      const front = p[0] * Math.cos(f) + p[2] * Math.sin(f);
      return front * Math.cos(TILT) + p[1] * Math.sin(TILT);
    };

    /** Start a story in a city that faces us, and send it to others in view. */
    const tell = () => {
      const inView = CITIES.map((c, i) => ({ c, i })).filter(({ c }) => depth(c) > 0.35 && depth(c, 4) > 0.3);
      const from = told === 0 ? { c: CITIES[0], i: 0 } : inView.filter((x) => x.i !== lastFrom)[Math.floor(Math.random() * Math.max(1, inView.length - 1))];
      if (!from) return;
      told += 1;
      lastFrom = from.i;
      waves.push({ at: from.c, start: clock, life: 3800, reach: 0.75 });
      CITIES.filter((c) => c !== from.c && depth(c, 3) > 0.05)
        .map((c) => ({ c, angle: Math.acos(Math.min(1, dot(from.c, c))), order: Math.random() }))
        .filter((x) => x.angle > 0.16)
        .sort((a, b) => a.order - b.order)
        .slice(0, 5)
        .forEach(({ c, angle }, i) => {
          const start = clock + 450 + i * 240;
          const life = 800 + angle * 950;
          lines.push({ a: from.c, b: c, angle, start, life });
          waves.push({ at: c, start: start + life * 0.96, life: 1800, reach: 0.15 });
        });
    };

    const draw = () => {
      const c = size / 2;
      const R = size * 0.43;
      const cf = Math.cos(facing);
      const sf = Math.sin(facing);
      const ct = Math.cos(TILT);
      const st = Math.sin(TILT);
      // Sphere to screen: x right, y down, z towards us.
      const place = (p: Vec, lift = 1): Vec => {
        const right = -p[0] * sf + p[2] * cf;
        const front = p[0] * cf + p[2] * sf;
        return [c + right * R * lift, c - (p[1] * ct - front * st) * R * lift, front * ct + p[1] * st];
      };

      ctx.clearRect(0, 0, size, size);

      // Light around the globe, then the globe itself: matte black, lit from the top left.
      const halo = ctx.createRadialGradient(c, c, R * 0.96, c, c, R * 1.16);
      halo.addColorStop(0, `rgba(${GOLD}, 0.2)`);
      halo.addColorStop(1, `rgba(${GOLD}, 0)`);
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, size, size);
      const body = ctx.createRadialGradient(c - R * 0.45, c - R * 0.5, R * 0.1, c, c, R);
      body.addColorStop(0, "#29292c");
      body.addColorStop(0.55, "#18181a");
      body.addColorStop(1, "#0c0c0d");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(c, c, R, 0, 6.2832);
      ctx.fill();
      const rim = ctx.createLinearGradient(c - R, c - R, c + R, c + R);
      rim.addColorStop(0, `rgba(${GOLD}, 0.65)`);
      rim.addColorStop(0.45, `rgba(${GOLD}, 0.12)`);
      rim.addColorStop(1, `rgba(${GOLD}, 0.04)`);
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Ripples, ready to test each dot against.
      const live = waves
        .map((w) => ({ w, t: (clock - w.start) / w.life }))
        .filter(({ t }) => t > 0 && t < 1)
        .map(({ w, t }) => {
          const edge = easeOut(t) * w.reach;
          return { at: w.at, edge, band: 0.045 + edge * 0.24, fade: Math.pow(1 - t, 1.1), near: Math.cos(Math.min(3.1, edge + 0.05)) };
        });

      // Land. Dots shrink and dim towards the edge, which is what makes it look round.
      const plain = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const lit = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const unit = R * 0.0118;
      for (let i = 0; i < dots.length; i += 3) {
        const px = dots[i];
        const py = dots[i + 1];
        const pz = dots[i + 2];
        const front = px * cf + pz * sf;
        const z = front * ct + py * st;
        if (z < 0.02) continue;
        const x = c + (-px * sf + pz * cf) * R;
        const y = c - (py * ct - front * st) * R;
        let glow = 0;
        for (const v of live) {
          const d = px * v.at[0] + py * v.at[1] + pz * v.at[2];
          if (d < v.near) continue;
          const off = Math.acos(Math.min(1, d)) - v.edge;
          if (off > 0.045 || off < -v.band) continue;
          glow = Math.max(glow, v.fade * (off > 0 ? 1 - off / 0.045 : 1 + off / v.band));
        }
        const r = unit * (0.45 + 0.55 * z) * (1 + glow * 0.55);
        const path = glow > 0.08 ? lit[Math.min(3, Math.floor(glow * 4))] : plain[Math.min(4, Math.floor(z * 5))];
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, 6.2832);
      }
      plain.forEach((p, i) => {
        ctx.fillStyle = `rgba(232, 214, 176, ${0.16 + i * 0.13})`;
        ctx.fill(p);
      });
      lit.forEach((p, i) => {
        ctx.fillStyle = `rgba(${GOLD}, ${0.55 + i * 0.15})`;
        ctx.fill(p);
      });

      // Lines: along the shortest way over the ground, lifted off the surface.
      ctx.lineCap = "round";
      for (const l of lines) {
        const t = (clock - l.start) / l.life;
        if (t <= 0) continue;
        const after = clock - l.start - l.life;
        const fade = after > 0 ? 1 - after / 1300 : 1;
        if (fade <= 0) continue;
        const reach = easeInOut(Math.min(1, t));
        const s = Math.sin(l.angle);
        const at = (u: number): Vec => {
          const m = Math.sin((1 - u) * l.angle) / s;
          const n = Math.sin(u * l.angle) / s;
          return place([l.a[0] * m + l.b[0] * n, l.a[1] * m + l.b[1] * n, l.a[2] * m + l.b[2] * n], 1 + Math.sin(u * Math.PI) * l.angle * 0.17);
        };
        const parts = 40;
        let prev = at(0);
        for (let i = 1; i <= parts; i++) {
          const u = (i / parts) * reach;
          const next = at(u);
          // Hidden once it passes behind the globe.
          const seen = Math.max(0, Math.min(1, (next[2] + 0.08) * 6));
          const bright = after > 0 ? 0 : Math.max(0, 1 - (reach - u) / 0.45);
          if (seen > 0) {
            ctx.strokeStyle = `rgba(${GOLD}, ${(0.32 + bright * bright * 0.65) * fade * seen})`;
            ctx.lineWidth = (0.9 + bright * 1.1) * (size / 560);
            ctx.beginPath();
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(next[0], next[1]);
            ctx.stroke();
          }
          prev = next;
        }
        if (after <= 0 && prev[2] > -0.05) {
          const g = ctx.createRadialGradient(prev[0], prev[1], 0, prev[0], prev[1], 12);
          g.addColorStop(0, `rgba(${GOLD}, 0.6)`);
          g.addColorStop(1, `rgba(${GOLD}, 0)`);
          ctx.fillStyle = g;
          ctx.fillRect(prev[0] - 12, prev[1] - 12, 24, 24);
          ctx.fillStyle = "rgb(255, 240, 208)";
          ctx.beginPath();
          ctx.arc(prev[0], prev[1], 2.1, 0, 6.2832);
          ctx.fill();
        }
      }

      // Cities: a point with a ring opening around it, flattened to lie on the surface.
      for (const w of waves) {
        const age = clock - w.start;
        if (age <= 0 || age > w.life + 500) continue;
        const [x, y, z] = place(w.at);
        if (z < 0.05) continue;
        const show = Math.min(1, age / 180) * Math.min(1, (w.life + 500 - age) / 600) * Math.min(1, z * 3);
        const big = w.reach > 0.3;
        const t = (age % 1400) / 1400;
        const ring = (4 + easeOut(t) * (big ? 30 : 15)) * (size / 560);
        ctx.strokeStyle = `rgba(${GOLD}, ${(1 - t) * 0.85 * show})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(x, y, ring, ring * Math.max(0.15, z), Math.atan2(y - c, x - c) + Math.PI / 2, 0, 6.2832);
        ctx.stroke();
        ctx.fillStyle = big ? `rgba(255, 240, 208, ${show})` : `rgba(${GOLD}, ${show})`;
        ctx.beginPath();
        ctx.arc(x, y, (big ? 3.8 : 2.6) * (size / 560), 0, 6.2832);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const passed = Math.min(now - last, 60);
      last = now;
      clock += passed;
      if (!drag) {
        // After a spin, ease back to the normal turn.
        speed += (TURN - speed) * Math.min(1, passed / 900);
        facing += (speed * passed) / 1000;
      }
      if (clock >= nextStory) {
        waves = waves.filter((w) => clock < w.start + w.life + 500);
        lines = lines.filter((l) => clock < l.start + l.life + 1300);
        tell();
        nextStory = clock + 5200;
      }
      draw();
    };

    const update = () => {
      const visible = onScreen && !document.hidden && canvas.clientWidth > 0;
      cancelAnimationFrame(frame);
      frame = 0;
      if (!visible) return;
      if (canvas.clientWidth !== size) measure();
      if (calm.matches) {
        draw();
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const down = (e: PointerEvent) => {
      if (calm.matches) return;
      drag = { x: e.clientX, t: performance.now() };
      speed = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const now = performance.now();
      const by = -(e.clientX - drag.x) / (size * 0.43);
      facing += by;
      speed = Math.max(-4, Math.min(4, (by / Math.max(8, now - drag.t)) * 1000));
      drag = { x: e.clientX, t: now };
    };
    const up = () => {
      if (drag && performance.now() - drag.t > 120) speed = 0;
      drag = null;
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      update();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      if (!canvas.clientWidth) return;
      measure();
      draw();
    });
    ro.observe(canvas);
    document.addEventListener("visibilitychange", update);
    calm.addEventListener("change", update);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", update);
      calm.removeEventListener("change", update);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`aspect-square cursor-grab touch-pan-y active:cursor-grabbing ${className}`} />;
}
