"use client";

import { useEffect, useRef, useState } from "react";
import { createAircraftGL } from "../../Contact/aircraftGL";
import type { AircraftFrame } from "../../Contact/aircraftGL";
import { AIRCRAFT_TAIL, buildAircraft } from "../../Contact/aircraftModel";
import type { Vec3 } from "../../Contact/aircraftModel";
import { DustWord } from "../../DustWord/DustWord";
import { createDustGL, STRIDE } from "../../Process/dustGL";
import { buildDigits, DIGITS_HALF_WIDTH } from "./digitsModel";

/** Пилинок на цифрах (великий екран і телефон: там цифри менші, тож пил і так густий) і на літаку. */
const DIGITS_DUST = { wide: 300000, narrow: 130000 };
const PLANE_DUST = { body: 120000, detail: 24000, prop: 10000 };
/** Пилинок сліду за літаком і вільного пилу довкола. */
const TRAIL = 2600;
const FIELD = 70;
/** Розмір літака: розмах крил вміщується в нуль із запасом. */
const PLANE = 0.31;
/** Пил літака дрібніший за пил цифр: деталі менші. */
const PLANE_GRAIN = 0.78;
/** Повне коло літака (крізь нуль, довкола правої четвірки, крізь нуль, довкола лівої), с. */
const LAP = 15;
/** Відстань камери в розмірах сцени: менше — сильніша перспектива. */
const CAMERA = 4;
/** Скільки збираються цифри, с; літак — слідом. */
const GATHER = 2.2;
const PLANE_DELAY = 1.1;
/** Поворот у спокої, радіани, і наскільки сцену повертає курсор. */
const REST: [number, number] = [-0.32, 0.1];
const LEAN: [number, number] = [0.3, 0.16];
/** Щільність полотна: навіть на звичайному екрані малюємо вдвічі щільніше, щоб дрібний пил був чітким. */
const MIN_DPR = 2, MAX_DPR = 2.5;
/** Кадр довший за це, с, — повільний; після стількох поспіль щільність полотна знижується. */
const SLOW = 0.03, SLOW_FRAMES = 24, LOW_DPR = 1.25;
/** Дрібні тверді пилинки без розмиття: обриси цифр і літака різкі. */
const SHARP = { grain: 0.58, crisp: 1.5, haze: 0 };

/** Половина шляху літака: з-за нуля просто на глядача, довкола правої четвірки й назад. Друга — дзеркальна. */
const HALF: Vec3[] = [
  [0, 0.02, 0.75],
  [0, 0, 0],
  [0, -0.02, -0.75],
  [0.62, -0.2, -1.3],
  [1.6, -0.36, -1.2],
  [2.28, -0.24, -0.3],
  [2.05, 0, 0.8],
  [1.1, 0.12, 1.45],
  [0.3, 0.08, 1.3],
];
const PATH: Vec3[] = [...HALF, ...HALF.map(([x, y, z]): Vec3 => [-x, y * 0.7, z])];

const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: Vec3): Vec3 => {
  const m = Math.hypot(...v) || 1;
  return [v[0] / m, v[1] / m, v[2] / m];
};

/** Замкнений шлях рівними відрізками: літак летить з однаковою швидкістю. */
const buildCourse = () => {
  const n = PATH.length, fine: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [PATH[(i + n - 1) % n], PATH[i], PATH[(i + 1) % n], PATH[(i + 2) % n]];
    for (let s = 0; s < 40; s++) {
      const t = s / 40;
      fine.push([0, 1, 2].map((k) => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))) as Vec3);
    }
  }
  const sums = [0];
  for (let i = 0; i < fine.length; i++) sums.push(sums[i] + Math.hypot(...add(fine[(i + 1) % fine.length], fine[i], -1)));
  const total = sums[fine.length];
  return (at: number): Vec3 => {
    const want = (((at % 1) + 1) % 1) * total;
    let lo = 0, hi = fine.length;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (sums[mid] <= want) lo = mid;
      else hi = mid;
    }
    const t = (want - sums[lo]) / (sums[lo + 1] - sums[lo] || 1);
    return add(fine[lo], add(fine[(lo + 1) % fine.length], fine[lo], -1), t);
  };
};

/**
 * Сцена сторінки 404 (декоративна, `aria-hidden`): об'ємні цифри «404» з пилу, а літак із «Контактів» заблукав —
 * пролітає крізь нуль на глядача, огинає четвірку й повертається. Сцену можна крутити мишею чи пальцем
 * (потім вона плавно стає на місце), трохи вона повертається й за курсором; курсор здуває пил.
 *
 * Полотно лежить на весь блок, під текстом, щоб літак і пил не обрізались; цифри стоять на місці цього елемента.
 * Рахує відеокарта; поза екраном сцена стоїть. З вимкненими анімаціями — нерухомий кадр; без WebGL — плоске «404» (DustWord).
 */
export function NotFoundScene({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const placeRef = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current, place = placeRef.current, block = canvas?.parentElement;
    if (!canvas || !place || !block) return;
    const ink = getComputedStyle(canvas).getPropertyValue("--color-accent");
    const wide = place.clientWidth > 480, share = wide ? 1 : 0.4;
    const planeDust = { body: PLANE_DUST.body * share, detail: PLANE_DUST.detail * share, prop: PLANE_DUST.prop * share, even: true };
    const dust = createDustGL(canvas, ink);
    const digits = dust && createAircraftGL(canvas, buildDigits(), ink, { body: wide ? DIGITS_DUST.wide : DIGITS_DUST.narrow, detail: 0, prop: 0 });
    const plane = digits && createAircraftGL(canvas, buildAircraft(), ink, planeDust);
    if (!dust || !digits || !plane) {
      const id = requestAnimationFrame(() => setFlat(true));
      return () => cancelAnimationFrame(id);
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const course = buildCourse();
    const specks = new Float32Array((TRAIL + FIELD) * STRIDE);
    /** Слід: місце в сцені, розсіювання, народження (с). */
    const trail = new Float32Array(TRAIL * 7).fill(-99);
    const field = Array.from({ length: FIELD }, () => ({
      at: [(Math.random() - 0.5) * 7, (Math.random() - 0.5) * 4, Math.random() < 0.4 ? -1.2 - Math.random() * 1.4 : 1 + Math.random() * 3] as Vec3,
      phase: Math.random() * 6.28,
    }));

    let width = 0, height = 0, scale = 1, origin: [number, number] = [0, 0];
    let frame = 0, last = 0, time = 0, visible = true, next = 0;
    let yaw = REST[0], pitch = REST[1], spin = 0, dragged = 0, roll = 0;
    let slow = 0, limit = MAX_DPR;
    let drag: { x: number; y: number } | null = null;
    const lean = { x: 0, y: 0 };
    const wind = { x: -9999, y: -9999, power: 0, gx: 0, gy: 0 };

    const resize = () => {
      width = block.clientWidth;
      height = block.clientHeight;
      const dpr = Math.min(Math.max(devicePixelRatio || 1, MIN_DPR), limit);
      dust.resize(width, height, dpr);
      digits.resize(width, height, dpr);
      plane.resize(width, height, dpr);
      const outer = block.getBoundingClientRect(), box = place.getBoundingClientRect();
      origin = [box.left - outer.left + box.width / 2, box.top - outer.top + box.height / 2];
      // Запас з боків: ближні частини повернутих цифр більші.
      scale = Math.min(box.width / (DIGITS_HALF_WIDTH * 2 * 1.18), box.height / 1.75);
    };

    const paint = (dt: number) => {
      time += dt;
      const ease = 1 - Math.exp(-dt * 3);
      if (!drag) {
        // Відпустили: сцена докручується за інерцією й повертається в найближче спокійне положення.
        spin *= Math.exp(-dt * 2.2);
        dragged += spin * dt;
        const home = Math.round(dragged / (Math.PI * 2)) * Math.PI * 2;
        if (Math.abs(spin) < 0.6) dragged += (home - dragged) * ease * 0.5;
        roll += (0 - roll) * ease * 0.5;
      }
      yaw += (REST[0] + lean.x * LEAN[0] + dragged - yaw) * (drag ? 1 - Math.exp(-dt * 18) : ease * 1.6);
      pitch += (REST[1] + lean.y * LEAN[1] + roll - pitch) * (drag ? 1 - Math.exp(-dt * 18) : ease * 1.6);
      wind.power *= Math.exp(-dt * 2.4);
      wind.gx *= Math.exp(-dt * 6);
      wind.gy *= Math.exp(-dt * 6);

      const camera: [number, number, number, number] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      const view = ([x, y, z]: Vec3): Vec3 => {
        const X = x * camera[0] + z * camera[1], Z = -x * camera[1] + z * camera[0];
        return [X, y * camera[2] - Z * camera[3], y * camera[3] + Z * camera[2]];
      };

      // На більшому екрані й пилинки більші: інакше цифри світлішали б.
      const base = { ...SHARP, grain: SHARP.grain * Math.max(0.8, Math.min(1.5, scale / 165)), camera, distance: CAMERA, focus: 0, origin, scale, wind: [wind.x, wind.y, wind.power] as Vec3, gust: [wind.gx, wind.gy] as [number, number] };
      const gather = (from: number) => (still ? 1 : Math.max(0, Math.min(1, (time - from) / GATHER)));
      const digitsFrame: AircraftFrame = { ...base, pos: [0, 0, 0], forward: [1, 0, 0], down: [0, 1, 0], right: [0, 0, 1], size: 1, soft: 1, spin: 0, gather: gather(0) };

      // Літак: місце, ніс — уздовж шляху, крен — у бік повороту.
      const at = still ? 0.125 : 0.93 + time / LAP;
      const pos = course(at), ahead = unit(add(course(at + 0.004), course(at - 0.004), -1));
      const later = unit(add(course(at + 0.03), course(at + 0.022), -1));
      const level = unit(add([0, 1, 0], ahead, -ahead[1]));
      const side = cross(ahead, level);
      const bank = Math.max(-1.05, Math.min(1.05, dot(later, side) * 1.9));
      const down = unit(add([level[0] * Math.cos(bank), level[1] * Math.cos(bank), level[2] * Math.cos(bank)], side, -Math.sin(bank)));
      // Ближче — пилинки більші, далі — дрібніші: тон літака однаковий на всьому шляху.
      const near = CAMERA / (CAMERA + view(pos)[2]);
      const planeFrame: AircraftFrame = {
        ...base, pos, forward: ahead, down, right: cross(ahead, down), size: PLANE, spin: time * 26, gather: gather(PLANE_DELAY),
        soft: 0.85, shade: 0.4, grain: (base.grain * PLANE_GRAIN * near * 1.9) / (1.15 + near * 0.75),
      };

      let n = 0;
      const speck = (p: Vec3, size: number, alpha: number, soften: number) => {
        const q = view(p), w = CAMERA + q[2];
        if (w < 0.6 || alpha <= 0.004) return;
        const persp = CAMERA / w;
        const x = origin[0] + q[0] * scale * persp, y = origin[1] + q[1] * scale * persp;
        specks.set([x, y, size * persp, alpha, soften, w / (CAMERA * 1.5) - 1], n++ * STRIDE);
      };
      if (!still && planeFrame.gather >= 0.95) {
        const tail = add(add(add(pos, ahead, AIRCRAFT_TAIL[0] * PLANE), down, AIRCRAFT_TAIL[1] * PLANE), ahead, -0.02);
        for (let i = 0; i < 12; i++) {
          const o = (next++ % TRAIL) * 7, r = () => (Math.random() - 0.5) * 0.035;
          trail.set([tail[0] + r(), tail[1] + r(), tail[2] + r(), r(), r() - 0.004, r(), time - Math.random() * dt], o);
        }
      }
      for (let i = 0; i < TRAIL; i++) {
        const o = i * 7, age = (time - trail[o + 6]) / 3.6;
        if (age < 0 || age > 1) continue;
        const k = age * 3.6;
        speck([trail[o] + trail[o + 3] * k, trail[o + 1] + trail[o + 4] * k, trail[o + 2] + trail[o + 5] * k], 1.7, 0.2 * (1 - age) ** 1.6, 0.1 + age * 0.4);
      }
      for (const { at: f, phase } of field) {
        const t = time * 0.16 + phase;
        speck([f[0] + Math.sin(t) * 0.16, f[1] + Math.cos(t * 0.8) * 0.14, f[2]], 3, 0.3 * digitsFrame.gather, Math.min(1, Math.abs(f[2]) * 0.4));
      }

      dust.draw(specks, n, () => {
        // Поки пил злітається, моделі ще нічого не закривають.
        if (digitsFrame.gather > 0.8) digits.mask(digitsFrame);
        if (planeFrame.gather > 0.8) plane.mask(planeFrame);
      });
      digits.draw(digitsFrame);
      plane.draw(planeFrame);
    };

    const tick = (now: number) => {
      frame = 0;
      // Після паузи (вкладка, прокрутка) не стрибаємо вперед.
      const gap = last ? (now - last) / 1000 : 0.016;
      // Відеокарта не встигає: малюємо грубше, зате плавно.
      slow = gap > SLOW && gap < 0.5 ? slow + 1 : 0;
      if (slow > SLOW_FRAMES && limit > LOW_DPR) {
        limit = LOW_DPR;
        resize();
      }
      paint(Math.min(0.05, gap));
      last = now;
      if (visible) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (still) paint(0);
      else if (!frame && visible) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    wake();
    const ro = new ResizeObserver(() => {
      resize();
      if (still) paint(0);
    });
    ro.observe(block);
    ro.observe(place);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(block);

    const onMove = (e: PointerEvent) => {
      const box = block.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        dragged -= dx * 0.008;
        roll = Math.max(-0.7, Math.min(0.7, roll + dy * 0.005));
        spin = spin * 0.6 - dx * 0.008 * 60 * 0.4;
        drag = { x: e.clientX, y: e.clientY };
        return;
      }
      if (e.pointerType !== "mouse") return;
      if (wind.x > -9000) {
        wind.gx = Math.max(-40, Math.min(40, wind.gx + (x - wind.x) * 0.5));
        wind.gy = Math.max(-40, Math.min(40, wind.gy + (y - wind.y) * 0.5));
        wind.power = Math.min(46, wind.power + Math.hypot(x - wind.x, y - wind.y) * 0.7);
      }
      wind.x = x;
      wind.y = y;
      lean.x = -((x / box.width) * 2 - 1);
      lean.y = (y / box.height) * 2 - 1;
    };
    const onLeave = () => {
      wind.x = wind.y = -9999;
      lean.x = lean.y = 0;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      place.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY };
      spin = 0;
      wind.power = 0;
    };
    const onUp = () => {
      drag = null;
      wind.x = wind.y = -9999;
    };
    if (!still) {
      block.addEventListener("pointermove", onMove);
      block.addEventListener("pointerleave", onLeave);
      place.addEventListener("pointerdown", onDown);
      place.addEventListener("pointerup", onUp);
      place.addEventListener("pointercancel", onUp);
    }
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      block.removeEventListener("pointermove", onMove);
      block.removeEventListener("pointerleave", onLeave);
      place.removeEventListener("pointerdown", onDown);
      place.removeEventListener("pointerup", onUp);
      place.removeEventListener("pointercancel", onUp);
      plane.dispose();
      digits.dispose();
      dust.dispose();
    };
  }, []);

  return (
    <>
      {!flat && <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />}
      <div
        ref={placeRef}
        aria-hidden="true"
        className={`${flat ? "" : "touch-pan-y select-none motion-safe:cursor-grab motion-safe:active:cursor-grabbing"} ${className ?? ""}`}
      >
        {flat && <DustWord word="404" tone="ink" />}
      </div>
    </>
  );
}
