"use client";

import Image from "next/image";
import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";

/** Пилинок, що збирають фото. */
const COUNT = 2600;
/** Найбільша щільність пікселів полотна. */
const MAX_DPR = 2;
/** Наскільки темною (0–1) має бути точка фото, щоб туди ліг пил: світле тло лишається порожнім. */
const MIN_DARK = 0.35;
/** Скільки секунд летить одна пилинка. */
const FLIGHT = 0.8;
/** Найбільша затримка старту пилинки, с: пил злітається хвилею, а не разом. */
const SPREAD = 0.35;
/** Коли (с від старту) починає проступати саме фото: пил тоді ще осідає. Далі 0,9 с — перехід у класах нижче. */
const REVEAL = 0.55;
/** Коли (с від старту) пил починає танути: фото під ним уже наполовину видно, тож зміни не помітно. */
const FADE_FROM = 0.75;
/** Скільки секунд пил тане. Разом з усім — до 1,5 с. */
const FADE = 0.7;
/** За скільки секунд пил проступає на початку. */
const APPEAR = 0.45;
/** Затримка старту, с: спершу з'являється заголовок (animate-rise). */
const START = 0.05;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Плавний старт і зупинка (0–1): для прозорості пилу. */
const smooth = (t: number) => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};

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
 * простору навколо лише в обрис людини (густіше там, де фото темніше; рамка й світле тло пилом не
 * позначаються); поки він осідає, крізь нього плавно проступає саме фото, а пил тане. Рамка, пропорція й кадрування — ті самі, що в AboutIntro. З вимкненими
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
  // true — фото проступає плавно з пилу; false — стає на місце одразу (після «Назад», запобіжник).
  const [soft, setSoft] = useState(false);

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

    // Після «Назад» (data-reveal-back, ScrollReveal) фото стоїть одразу; з вимкненими анімаціями — м'яко проявляється, без пилу.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || document.documentElement.hasAttribute("data-reveal-back")) {
      raf = requestAnimationFrame(() => {
        if (still) setSoft(true);
        show();
      });
      return () => {
        window.clearTimeout(safety);
        cancelAnimationFrame(raf);
      };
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
        const i = (Math.floor(y) * sw + Math.floor(x)) * 4;
        const light =
          (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
        // Тим імовірніше, чим темніше фото в цій точці; світле тло — без пилу, щоб не проступала рамка.
        if (1 - light < MIN_DARK || Math.random() > Math.pow(1 - light, 1.6)) continue;
        // Старт — з простору навколо фото, у межах полотна.
        const angle = Math.random() * Math.PI * 2;
        const reach =
          Math.max(sw, sh) * (0.25 + Math.random() * 0.45);
        dust.push({
          x0: ox + sw / 2 + Math.cos(angle) * reach,
          y0: oy + sh / 2 + Math.sin(angle) * reach,
          x1: ox + x,
          y1: oy + y,
          delay: Math.random() * SPREAD,
          size: 0.8 + Math.random() * 0.9,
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
          setSoft(true);
          show();
        }
        const fade = 1 - smooth((t - FADE_FROM) / FADE);
        if (fade <= 0) return;
        ctx.globalAlpha = 0.75 * fade * smooth(t / APPEAR);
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
    // data-parallax: фото разом із полотном трохи рухається за прокруткою (ScrollReveal).
    <div ref={wrapRef} data-parallax className={`relative text-ink ${className ?? ""}`}>
      {/* Як на першому екрані головної: сіра рамка bg-line, пропорція портрета, фото збільшене й зсунуте. */}
      <figure
        ref={figureRef}
        className={`relative aspect-portrait overflow-hidden rounded-card ${soft ? "transition-colors duration-900 ease-glide" : ""} ${shown ? "bg-line" : "bg-transparent"}`}
      >
        <Image
          src={photo}
          alt={alt}
          sizes={sizes}
          quality={95}
          className={`absolute inset-0 size-full object-cover object-bottom ${
            soft ? "transition-opacity duration-900 ease-glide" : ""
          } ${
            shown ? "opacity-100" : "opacity-0"
          }`}
        />
      </figure>
      {/* Полотно значно ширше за фото: пил злітається з простору навколо, і край полотна його не обрізає. */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-section">
        <canvas ref={canvasRef} className="size-full" />
      </div>
    </div>
  );
}
