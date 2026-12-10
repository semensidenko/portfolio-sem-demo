"use client";

import { useEffect, useRef } from "react";
import { scrollToStep } from "./scrollToStep";

/** Радіус клубка, px. */
const RADIUS = 18;
/** Ширина полотна навколо лінії, px: клубок, вусики й слід уміщаються з запасом. */
const BAND = 104;
/** Вузлів на поверхні клубка. */
const NODES = 30;
/** З кількома найближчими вузлами з'єднаний кожен вузол. */
const LINKS = 3;
/** Ниток на кожне з'єднання. */
const STRANDS = 5;
/** Вусиків, що стирчать із клубка. */
const TENDRILS = 8;
/** Пилинок усередині клубка. */
const DUST = 140;

type Vec = [number, number, number];

/** Нитка між двома вузлами: дуга, що звивається власним ритмом. */
interface Strand {
  a: number;
  /** Сусідній вузол — куди нитка лягає, коли клубок розплутаний. */
  b: number;
  /** Далекий вузол — куди нитка тягнеться навскіс через клубок, поки він заплутаний. */
  t: number;
  /** Напрям і сила звивання (3D), фаза й швидкість. */
  wx: number;
  wy: number;
  wz: number;
  phase: number;
  speed: number;
  /** Наскільки дуга вигинається назовні від центру. */
  bulge: number;
}

/** Вусик: тонка нитка з вузла назовні, що повільно ворушиться. */
interface Tendril {
  node: number;
  length: number;
  phase: number;
  curl: number;
}

interface Trail {
  x: number;
  y: number;
  size: number;
  life: number;
}

/**
 * Кроки «Процесу» з «матерією» на лінії (клієнтська частина Process). Ліворуч від кроків —
 * вертикальна лінія; нею вниз за прокруткою (центр екрана) тече клубок: об'ємна куля з тонких
 * білих ниток, що звиваються між яскравими вузлами, з вусиками назовні й пилом усередині; клубок
 * повільно обертається. На першому кроці він заплутаний — нитки тягнуться навскіс через нього; з
 * прокруткою розплутується: нитки лягають рівними дугами між сусідніми вузлами, вусики втягуються,
 * пил осідає на кулю. Клубок м'яко доганяє точку прокрутки, як рідина, на швидкості витягується, а
 * позаду лишає слід, що поволі гасне.
 * Пройдена частина лінії біліє, крок біля клубка яскравий (`data-on`), пройдені (`data-done`) і наступні однаково приглушені, щоб виділявся лише поточний.
 * З вимкненими анімаціями клубка немає, усі кроки однаково яскраві.
 */
export function ProcessMatter({ steps }: { steps: string[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current, canvas = canvasRef.current, fill = fillRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !fill || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const color = getComputedStyle(canvas).getPropertyValue("--color-canvas").trim();
    // Тло блоку: ним клубок «затуляє» лінію позаду себе — видно, що він об'ємний.
    const shade = getComputedStyle(canvas).getPropertyValue("--color-accent").trim();
    const items = [...root.querySelectorAll<HTMLElement>("li")];
    const half = BAND / 2;
    let height = 0, y = 0, vy = 0, target = 0, frame = 0, visible = false;

    const rnd = Math.random;
    // Вузли рівномірно по кулі (спіраль Фібоначчі) з легким розкидом — клубок не ідеально круглий.
    const nodes: Vec[] = Array.from({ length: NODES }, (_, i) => {
      const z = 1 - (2 * (i + 0.5)) / NODES, r = Math.sqrt(1 - z * z), a = i * 2.39996;
      return [Math.cos(a) * r, z, Math.sin(a) * r];
    });
    // Поки клубок заплутаний, вузли розкидані глибше й далі від кулі; розплутаний — рівно на ній.
    const nodeJitter = nodes.map(() => 0.85 + rnd() * 0.25);
    const nodePhase = nodes.map(() => rnd() * Math.PI * 2);
    /** Далекий вузол для заплутаної нитки: навскіс через клубок. */
    const farFrom = (i: number) => {
      for (let n = 0; n < 20; n++) {
        const j = Math.floor(rnd() * NODES), p = nodes[i], q = nodes[j];
        if (j !== i && (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 > 1.2) return j;
      }
      return (i + NODES / 2) % NODES;
    };
    // Нитки: кожен вузол — з кількома найближчими, по кілька ниток на з'єднання.
    const strands: Strand[] = [];
    const seen = new Set<string>();
    nodes.forEach((p, i) => {
      const near = nodes
        .map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2] as const)
        .filter(([j]) => j !== i)
        .sort((x, y) => x[1] - y[1])
        .slice(0, LINKS);
      for (const [j] of near) {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        for (let k = 0; k < STRANDS; k++) {
          strands.push({
            a: i,
            b: j,
            t: rnd() < 0.4 ? farFrom(i) : j,
            wx: rnd() * 2 - 1,
            wy: rnd() * 2 - 1,
            wz: rnd() * 2 - 1,
            phase: rnd() * Math.PI * 2,
            speed: 0.6 + rnd() * 1.4,
            bulge: 1.05 + rnd() * 0.3,
          });
        }
      }
    });
    const tendrils: Tendril[] = Array.from({ length: TENDRILS }, () => ({
      node: Math.floor(rnd() * NODES),
      length: 0.15 + rnd() * 0.3,
      phase: rnd() * Math.PI * 2,
      curl: (rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 0.8),
    }));
    const dust: Vec[] = Array.from({ length: DUST }, () => {
      const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z), k = Math.cbrt(rnd()) * 0.95;
      return [Math.cos(a) * r * k, z * k, Math.sin(a) * r * k];
    });
    const trail: Trail[] = [];
    let time = 0;
    /** Наскільки клубок розплутаний: 0 — на першому кроці, 1 — на останньому (за прокруткою). */
    let order = 0, orderTarget = 0;

    const resize = () => {
      // Клубок дрібний і з тонких ниток — малюємо з запасом щільності (не менше 3×), інакше він пікселізований.
      const dpr = Math.min(Math.max(3, window.devicePixelRatio || 1), 4);
      height = root.offsetHeight + BAND;
      canvas.style.height = `${height}px`;
      canvas.width = BAND * dpr;
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const track = root.closest<HTMLElement>("[data-process-track]");
    const section = root.closest("section");

    /**
     * Точка прокрутки в координатах списку кроків. Блок закріплений (доріжка вища за блок) —
     * прогрес прокрутки доріжки веде згусток від центру першого кроку до центру останнього.
     * Не закріплений (вузький екран) — центр екрана.
     */
    const measure = () => {
      const box = root.getBoundingClientRect();
      const run = track && section ? track.offsetHeight - section.offsetHeight : 0;
      if (track && section && run > 1) {
        const pinTop = parseFloat(getComputedStyle(section).top) || 0;
        const p = Math.min(1, Math.max(0, (pinTop - track.getBoundingClientRect().top) / run));
        const centres = items.map((li) => li.offsetTop + li.offsetHeight / 2);
        const at = p * (centres.length - 1);
        const i = Math.min(centres.length - 2, Math.floor(at));
        target = centres[i] + (centres[i + 1] - centres[i]) * (at - i);
        orderTarget = p;
        // Прогрес кроків (0…4) — для декоративних шарів блоку, що йдуть за кроками.
        track.dataset.stage = at.toFixed(3);
        return;
      }
      target = Math.min(root.offsetHeight, Math.max(0, window.innerHeight / 2 - box.top));
      orderTarget = root.offsetHeight ? target / root.offsetHeight : 0;
    };

    /** Підсвітка кроків і залита лінія — за самим згустком, а не за прокруткою. */
    const mark = () => {
      fill.style.height = `${y}px`;
      const top = root.getBoundingClientRect().top;
      for (const li of items) {
        const box = li.getBoundingClientRect();
        const centre = box.top + box.height / 2 - top;
        li.toggleAttribute("data-on", Math.abs(centre - y) < box.height / 2);
        li.toggleAttribute("data-done", centre < y - box.height / 2);
      }
    };

    const tick = () => {
      // Згусток доганяє точку прокрутки пружно — як рідина, а не стрибком.
      vy = (vy + (target - y) * 0.08) * 0.72;
      y += vy;
      mark();
      const cy = y + half;
      ctx.clearRect(0, 0, BAND, height);
      ctx.fillStyle = color;

      // Слід: на швидкості від згустку відриваються пилинки й поволі гаснуть на лінії.
      const speed = Math.abs(vy);
      if (speed > 0.3) {
        for (let k = 0; k < Math.min(6, speed); k++) {
          trail.push({ x: half + (Math.random() - 0.5) * 10, y: cy - Math.sign(vy) * (10 + Math.random() * 14), size: 0.6 + Math.random(), life: 1 });
        }
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life -= 0.012;
        p.x += (half - p.x) * 0.02;
        if (p.life <= 0) { trail.splice(i, 1); continue; }
        ctx.globalAlpha = p.life * 0.7;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      // Клубок: повільно обертається й хитається; на швидкості витягується вздовж лінії, як крапля.
      // Що далі прокрутка, то він розплутаніший: нитки з'єднують сусідні вузли рівними дугами по кулі.
      time += 1 / 60;
      order += (orderTarget - order) * 0.04;
      const u = order * order * (3 - 2 * order), mess = 1 - u;
      const stretch = 1 + Math.min(1.2, speed * 0.06);
      const rotY = time * 0.35, rotX = 0.35 + Math.sin(time * 0.4) * 0.15;
      const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);
      /** Поворот точки клубка й проєкція на полотно: x, y, глибина (-1 — до нас, 1 — від нас). */
      const project = (x: number, yy: number, z: number) => {
        const x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
        const y1 = yy * cX - z1 * sX, z2 = yy * sX + z1 * cX;
        // Сильніша перспектива: ближній бік помітно більший за дальній.
        const persp = 2.2 / (2.2 + z2);
        return [half + x1 * RADIUS * persp, cy + y1 * RADIUS * persp * stretch, z2] as const;
      };
      // Вузли «дихають» — клубок живий; заплутаний дихає сильніше, розплутаний — ледь-ледь.
      const pos = nodes.map((p, i) => {
        const k = (nodeJitter[i] * mess + u) * (1 + Math.sin(time * 1.3 + nodePhase[i]) * (0.015 + 0.06 * mess));
        return [p[0] * k, p[1] * k, p[2] * k] as Vec;
      });
      // Дальній бік ледь видно, ближній — яскравий: так клубок читається як куля, а не як плаский малюнок.
      const depthAlpha = (z: number) => 0.12 + 0.88 * Math.pow(1 - (z + 1) / 2, 1.4);

      // Тінь-куля: темне тло блоку затуляє лінію позаду клубка, м'яко згасаючи до краю.
      const body = ctx.createRadialGradient(half, cy, 0, half, cy, RADIUS * 1.05);
      body.addColorStop(0, shade);
      body.addColorStop(0.75, shade);
      body.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(half, cy, RADIUS * 1.05, RADIUS * 1.05 * stretch, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;

      // Пил усередині — ледь видно, дає об'єм; коли клубок розплутується, пил осідає на кулю оболонкою.
      for (const d of dust) {
        const dl = Math.hypot(d[0], d[1], d[2]) || 1, k = mess + u / dl;
        const [px, py, pz] = project(d[0] * k, d[1] * k, d[2] * k);
        ctx.globalAlpha = 0.25 * depthAlpha(pz);
        ctx.fillRect(px, py, 0.8, 0.8);
      }

      // Нитки: дуга між вузлами вигинається назовні по кулі й звивається; дальні тьмяніші.
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Три шари за глибиною: дальні нитки тонкі й тьмяні, ближні — товщі й яскраві.
      const levels = [0.05, 0.16, 0.42];
      const widths = [0.4, 0.55, 0.85];
      for (let level = 0; level < levels.length; level++) {
        ctx.globalAlpha = levels[level];
        ctx.lineWidth = widths[level];
        ctx.beginPath();
        for (const st of strands) {
          // Кінець нитки переїжджає з далекого вузла на сусідній; звивання стихає.
          const A = pos[st.a], N = pos[st.b], T = pos[st.t];
          const B: Vec = [T[0] * mess + N[0] * u, T[1] * mess + N[1] * u, T[2] * mess + N[2] * u];
          const w = Math.sin(time * st.speed + st.phase) * (0.03 + 0.2 * mess);
          // Середина: заплутаний — з випадковим вигином, розплутаний — рівно на кулі (дуга великого кола).
          const cx2 = (A[0] + B[0]) / 2, cy2 = (A[1] + B[1]) / 2, cz2 = (A[2] + B[2]) / 2;
          const lift = u / (Math.hypot(cx2, cy2, cz2) || 1) + mess * st.bulge;
          const mx = cx2 * lift + st.wx * w;
          const my = cy2 * lift + st.wy * w;
          const mz = cz2 * lift + st.wz * w;
          const pa = project(A[0], A[1], A[2]), pm = project(mx, my, mz), pb = project(B[0], B[1], B[2]);
          const depth = (pa[2] + pb[2]) / 2;
          const l = depth < -0.25 ? 2 : depth < 0.3 ? 1 : 0;
          if (l !== level) continue;
          ctx.moveTo(pa[0], pa[1]);
          // Через середину: контрольна точка, щоб дуга пройшла саме через pm.
          ctx.quadraticCurveTo(2 * pm[0] - (pa[0] + pb[0]) / 2, 2 * pm[1] - (pa[1] + pb[1]) / 2, pb[0], pb[1]);
        }
        // Вусики назовні — у найближчому шарі.
        if (level === 2) {
          for (const t of tendrils) {
            // Вусики втягуються, поки клубок розплутується.
            const P = pos[t.node];
            const sway = Math.sin(time * 0.9 + t.phase) * mess;
            const out = 1 + t.length * mess;
            const pa = project(P[0], P[1], P[2]);
            const half2 = 1 + (t.length * mess) / 2;
            const pm = project(P[0] * half2 + t.curl * 0.2 * sway, P[1] * half2 - t.curl * 0.15 * mess, P[2] * half2);
            const pe = project(P[0] * out + t.curl * 0.3 * sway, P[1] * out + 0.1 * sway, P[2] * out);
            ctx.moveTo(pa[0], pa[1]);
            ctx.quadraticCurveTo(pm[0], pm[1], pe[0], pe[1]);
          }
        }
        ctx.stroke();
      }

      // Вузли — яскраві точки, ближні більші.
      for (const p of pos) {
        const [px, py, pz] = project(p[0], p[1], p[2]);
        const a = depthAlpha(pz);
        const size = 0.5 + Math.pow(1 - (pz + 1) / 2, 1.5) * 2;
        ctx.globalAlpha = a;
        // Круглі вузли — чисті на будь-якій щільності екрана.
        ctx.beginPath();
        ctx.arc(px, py, size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    resize();
    measure();
    y = target;
    mark();

    // Анімуємо, лише поки блок на екрані.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(root);
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative pl-8 desk:h-full">
      {/* Лінія, її пройдена частина й полотно зі згустком — декоративні. */}
      <span aria-hidden="true" className="absolute inset-y-0 left-2 w-px bg-ink-muted" />
      <span ref={fillRef} aria-hidden="true" className="absolute top-0 left-2 h-0 w-px bg-canvas motion-reduce:hidden" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute motion-reduce:hidden"
        // Полотно — смуга шириною BAND з центром на лінії (left-2 = 8px) і запасом згори.
        style={{ left: 8 - BAND / 2, top: -BAND / 2, width: BAND }}
      />
      {/* Від desk кроки ділять висоту блоку (екран під шапкою) порівну — блок уміщається в екран. */}
      <ol className="desk:flex desk:h-full desk:flex-col">
        {steps.map((step, i) => (
          <li
            key={step}
            className="group relative grid grid-cols-6 gap-4 py-6 pl-4 opacity-20 transition-opacity duration-500 motion-reduce:opacity-100 motion-reduce:transition-none data-on:opacity-100 desk:flex-1 desk:content-center desk:py-2"
          >
            {/* Точка кроку на лінії (-left-6: від краю пункту назад до лінії, 32 − 8px; `pl-4` пункту
                відсуває сам текст ще на 16px, щоб він не прилипав до лінії): згусток «запалює»
                її — поточна більша й біла, пройдені білі, наступні тьмяні. */}
            <span
              aria-hidden="true"
              className="absolute top-1/2 -left-6 size-2 -translate-1/2 rounded-control bg-ink-muted transition duration-500 group-data-done:bg-canvas group-data-on:scale-150 group-data-on:bg-canvas motion-reduce:transition-none"
            />
            {/* Від desk номер показує великий «барабан» цифр ліворуч (ProcessStages), тож тут він не
                дублюється; з вимкненими анімаціями барабана немає — номер лишається. */}
            <span className="col-span-1 text-label text-line desk:motion-safe:hidden">
              {String(i + 1).padStart(2, "0")}
            </span>
            {/* Крок можна обрати самому: кнопка веде до нього (у закріпленому блоці — до його частки доріжки). */}
            <button
              type="button"
              onClick={(e) => scrollToStep(e.currentTarget, i)}
              className="col-span-5 tap-target cursor-pointer text-left text-heading text-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas desk:col-span-6 desk:text-step"
            >
              {step}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
