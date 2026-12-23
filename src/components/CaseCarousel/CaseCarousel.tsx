"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { CaseCard } from "../CaseCard/CaseCard";
import type { CaseCardProps } from "../CaseCard/CaseCard";

export interface CaseCarouselProps {
  /** Кейси для показу. */
  cases: CaseCardProps[];
  /** Назва каруселі для скрінрідера. */
  label?: string;
  /** Підписи кнопок і ролі для скрінрідера потрібною мовою. */
  labels?: CaseCarouselLabels;
  /** Поява при завантаженні: видимі картки піднімаються одна за одною; число — затримка першої, с. Без нього карусель видно одразу. */
  enterDelay?: number;
}

export interface CaseCarouselLabels {
  /** Як скрінрідер називає тип елемента: «карусель». */
  roleDescription: string;
  /** Початок підпису крапки, до нього додається номер: «Показати кейс». */
  showCase: string;
}

export const defaultCarouselLabels: CaseCarouselLabels = {
  roleDescription: "карусель",
  showCase: "Показати кейс",
};

const SWIPE_PX = 50;
const DURATION_MS = 600; // як у старому макеті
const ENTER_STEP = 0.25; // крок між картками при появі, с
const CLONES = 2; // найбільше карток в одному кадрі — для безкінечної прокрутки

/** Крива ease-glide (cubic-bezier(0.65, 0, 0.35, 1)) для JS-анімації прокрутки. */
function glide(t: number) {
  const [x1, y1, x2, y2] = [0.65, 0, 0.35, 1];
  const bez = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bez(x1, x2, mid) < t) lo = mid;
    else hi = mid;
  }
  return bez(y1, y2, (lo + hi) / 2);
}

/**
 * Карусель кейсів, як у старому макеті: від `desk` (1024px) видно дві картки, вужче — одну.
 * Крок — одна картка, прокрутка безкінечна вперед (після останнього кейса знову перший).
 * Сама не гортається: лише свайпом, мишею, трекпадом і крапками.
 */
export function CaseCarousel({ cases, label = "Кейси", labels = defaultCarouselLabels, enterDelay }: CaseCarouselProps) {
  const count = cases.length;
  /** Клас і затримка появи для картки (або крапок) за номером у черзі. */
  const enter = (order: number) =>
    enterDelay === undefined
      ? { className: "" }
      : {
          className: "motion-safe:animate-rise",
          style: { "--delay": `${enterDelay + order * ENTER_STEP}s` } as CSSProperties,
        };
  const items = [...cases, ...cases.slice(0, Math.min(CLONES, count))];

  const trackRef = useRef<HTMLDivElement>(null);
  const rawRef = useRef(0); // положення з урахуванням клонів: 0..count
  const animRef = useRef<number | null>(null);
  const settleRef = useRef<number | null>(null);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const [current, setCurrent] = useState(0);

  const step = () => (trackRef.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setScroll = useCallback((left: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.scrollSnapType = "none";
    track.scrollLeft = left;
  }, []);

  /** Якщо стоїмо на клоні першого кейса — непомітно перестрибуємо на справжній. */
  const normalize = useCallback(() => {
    const track = trackRef.current;
    const width = step();
    if (!track || !width) return;
    const raw = Math.round(track.scrollLeft / width);
    if (raw >= count) setScroll((raw - count) * width);
    track.style.scrollSnapType = "";
  }, [count, setScroll]);

  const animateTo = useCallback(
    (raw: number) => {
      const track = trackRef.current;
      const width = step();
      if (!track || !width) return;
      if (animRef.current) cancelAnimationFrame(animRef.current);
      const from = track.scrollLeft;
      const to = raw * width;
      if (reduceMotion()) {
        setScroll(to);
        normalize();
        return;
      }
      const start = performance.now();
      track.style.scrollSnapType = "none";
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION_MS);
        track.scrollLeft = from + (to - from) * glide(t);
        if (t < 1) animRef.current = requestAnimationFrame(tick);
        else {
          animRef.current = null;
          normalize();
        }
      };
      animRef.current = requestAnimationFrame(tick);
    },
    [normalize, setScroll],
  );

  const next = useCallback(() => animateTo(rawRef.current + 1), [animateTo]);
  const prev = useCallback(() => {
    if (rawRef.current === 0) {
      setScroll(count * step());
      rawRef.current = count;
    }
    animateTo(rawRef.current - 1);
  }, [animateTo, count, setScroll]);

  // Положення з прокрутки; після рідної прокрутки (свайп, трекпад) — вирівнювання з клона.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const width = step();
      if (!width) return;
      rawRef.current = Math.round(track.scrollLeft / width);
      setCurrent(rawRef.current % count);
      if (settleRef.current) window.clearTimeout(settleRef.current);
      settleRef.current = window.setTimeout(() => {
        if (!animRef.current && !drag.current) normalize();
      }, 150);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [count, normalize]);

  // Перетягування мишею.
  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0 || !trackRef.current) return;
    if (animRef.current) cancelAnimationFrame(animRef.current);
    drag.current = { x: e.clientX, scroll: trackRef.current.scrollLeft, moved: false };
    trackRef.current.style.scrollSnapType = "none";
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || !trackRef.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    trackRef.current.scrollLeft = d.scroll - dx;
  }

  function endDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const dx = e.clientX - d.x;
    rawRef.current = Math.round(d.scroll / (step() || 1));
    suppressClick.current = d.moved;
    if (dx <= -SWIPE_PX) next();
    else if (dx >= SWIPE_PX) prev();
    else animateTo(rawRef.current);
  }

  return (
    <div
      role="region"
      aria-roledescription={labels.roleDescription}
      aria-label={label}
      className="relative"
    >
      <div
        ref={trackRef}
        className="scrollbar-none -mx-1.5 flex snap-x snap-mandatory overflow-x-auto pointer-fine:cursor-grab desk:-mx-2.5"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          // Після перетягування не переходимо за посиланням картки.
          if (suppressClick.current) {
            e.preventDefault();
            suppressClick.current = false;
          }
        }}
      >
        {items.map((item, i) => {
          const clone = i >= count;
          return (
            <div
              key={item.href + i}
              aria-hidden={clone || undefined}
              inert={clone || undefined}
              className="w-full shrink-0 snap-start px-1.5 desk:w-1/2 desk:px-2.5"
            >
              {/* Поява — лише в карток першого кадру: решта виїжджає вже готовою. */}
              <div {...(i < CLONES ? enter(i) : {})}>
                <CaseCard {...item} />
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div
          style={enter(1).style}
          className={`absolute bottom-1.5 left-2.5 flex items-center desk:bottom-2.25 desk:left-3.25 ${enter(1).className}`}
        >
          {cases.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${labels.showCase} ${i + 1}`}
              aria-current={i === current ? "true" : undefined}
              onClick={() => animateTo(i)}
              className="inline-flex tap-target cursor-pointer items-center justify-center rounded-control px-1 py-2 focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span
                className={`block size-2.5 rounded-control bg-canvas transition duration-200 motion-reduce:transition-none ${
                  i === current ? "scale-130" : "opacity-50"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
