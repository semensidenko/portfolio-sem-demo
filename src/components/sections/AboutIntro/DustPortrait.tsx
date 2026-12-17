"use client";

import Image from "next/image";
import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";

/** Пилинок, що збирають фото. */
const COUNT = 2600;
/** Найбільша щільність пікселів полотна. */
const MAX_DPR = 2;
/** Скільки секунд летить одна пилинка. */
const FLIGHT = 0.65;
/** Найбільша затримка старту пилинки, с: пил злітається хвилею, а не разом. */
const SPREAD = 0.3;
/** Коли (с від старту) проявляється саме фото. */
const REVEAL = 0.7;
/** Скільки секунд пил тане після появи фото. */
const FADE = 0.45;
/** Затримка старту, с: спершу з'являється заголовок (animate-rise). */
const START = 0.05;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

interface Dust {
  /** Звідки летить (px полотна). */
  x0: number;
  y0: number;
  /** Куди: точка фото. */
  x1: number;
  y1: number;
  /** Затримка старту, с. */
  delay: number;
  /** Розмір, px. */
  size: number;
}

/**
 * Фото секції `#about-intro`, що збирається з пилу: коли сторінка відкривається, пил злітається з
 * простору навколо в рамку й обрис людини на фото (густіше там, де фото темніше), потім проявляється
 * саме фото, а пил тане. Рамка, пропорція й кадрування — ті самі, що в AboutIntro. З вимкненими
 * анімаціями (або якщо скрипт не спрацював за 3 с) фото просто стоїть на місці. Полотно декоративне
 * (`aria-hidden`), фото з `alt` — через next/image.
 */
export function DustPortrait({
  photo,
  alt,
  sizes,
  className,
}: {
  photo: StaticImageData;
  alt: string;
  sizes: string;
  /** Місце в сітці секції. */
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // false — фото сховане, поки збирається пил; true — фото видно.
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    const img = figure?.querySelector("img");
    if (!wrap || !figure || !canvas || !img) return;

    let raf = 0;
    let cancelled = false;
    const show = () => !cancelled && setShown(true);
    // Запобіжник: що б не сталося, фото з'явиться.
    const safety = window.setTimeout(show, 3000);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show();
      return () => window.clearTimeout(safety);
    }

    const start = () => {
      if (cancelled) return;
      const box = canvas.getBoundingClientRect();
      const fig = figure.getBoundingClientRect();
      const pic = img.getBoundingClientRect();
      if (!box.width || !fig.width) return show();

      // Фото в тому самому кадруванні, що на сторінці, — щоб знати, де темніше (людина).
      const sw = Math.round(fig.width);
      const sh = Math.round(fig.height);
      const probe = document.createElement("canvas");
      probe.width = sw;
      probe.height = sh;
      const pc = probe.getContext("2d", { willReadFrequently: true });
      if (!pc) return show();
      pc.fillStyle = "#fff";
      pc.fillRect(0, 0, sw, sh);
      pc.drawImage(
        img,
        pic.left - fig.left,
        pic.top - fig.top,
        pic.width,
        pic.height,
      );
      let data: Uint8ClampedArray;
      try {
        data = pc.getImageData(0, 0, sw, sh).data;
      } catch {
        return show();
      }

      const ox = fig.left - box.left;
      const oy = fig.top - box.top;
      const dust: Dust[] = [];
      let tries = 0;
      while (dust.length < COUNT && tries < COUNT * 40) {
        tries++;
        const x = Math.random() * sw;
        const y = Math.random() * sh;
        const edge = x < 1.5 || y < 1.5 || x > sw - 1.5 || y > sh - 1.5;
        const i = (Math.floor(y) * sw + Math.floor(x)) * 4;
        const light =
          (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
        // Рамка — завжди; усередині — тим імовірніше, чим темніше фото в цій точці.
        if (!edge && Math.random() > Math.pow(1 - light, 1.6) + 0.02) continue;
        // Старт — з простору навколо фото.
        const angle = Math.random() * Math.PI * 2;
        const reach =
          Math.max(box.width, box.height) * (0.25 + Math.random() * 0.4);
        dust.push({
          x0: ox + sw / 2 + Math.cos(angle) * reach,
          y0: oy + sh / 2 + Math.sin(angle) * reach,
          x1: ox + x,
          y1: oy + y,
          delay: Math.random() * SPREAD,
          size: edge ? 1.2 : 0.8 + Math.random() * 0.9,
        });
      }

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return show();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = getComputedStyle(wrap).color;

      let t0 = 0;
      let revealed = false;
      const frame = (now: number) => {
        if (!t0) t0 = now;
        const t = (now - t0) / 1000 - START;
        ctx.clearRect(0, 0, box.width, box.height);
        if (t >= REVEAL && !revealed) {
          revealed = true;
          show();
        }
        const fade = t > REVEAL ? Math.max(0, 1 - (t - REVEAL) / FADE) : 1;
        if (fade <= 0) return;
        ctx.globalAlpha = 0.75 * fade * Math.min(1, Math.max(0, t / 0.3));
        for (const d of dust) {
          const k = easeOut(Math.min(1, Math.max(0, (t - d.delay) / FLIGHT)));
          ctx.fillRect(
            d.x0 + (d.x1 - d.x0) * k,
            d.y0 + (d.y1 - d.y0) * k,
            d.size,
            d.size,
          );
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      cancelAnimationFrame(raf);
      img.removeEventListener("load", start);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative text-ink ${className ?? ""}`}>
      {/* Як на першому екрані головної: сіра рамка bg-line, пропорція портрета, фото збільшене й зсунуте. */}
      <figure
        ref={figureRef}
        className={`relative aspect-portrait overflow-hidden rounded-card transition-colors duration-450 ease-soft motion-reduce:transition-none ${shown ? "bg-line" : "motion-safe:bg-transparent bg-line"}`}
      >
        <Image
          src={photo}
          alt={alt}
          sizes={sizes}
          quality={95}
          className={`absolute inset-0 size-full object-cover object-bottom transition-opacity duration-450 ease-soft motion-reduce:transition-none ${
            shown ? "opacity-100" : "motion-safe:opacity-0"
          }`}
        />
      </figure>
      {/* Полотно ширше за фото: пил злітається з простору навколо. */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-8">
        <canvas ref={canvasRef} className="size-full" />
      </div>
    </div>
  );
}
