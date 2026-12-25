"use client";

import { useEffect, useRef } from "react";
import { createDustGL, hexToRgb, STRIDE } from "./dustGL";
import { createParts, createProcessGL, TEXT_COUNT } from "./processGL";
import { processScene } from "./processScene";
import { scrollToStep } from "./scrollToStep";
import { sampleText } from "./textDust";

/** Пилинок у фігурі (з WebGL; без нього — менше, бо малює процесор). */
const COUNT_GL = 11000;
const COUNT_2D = 8000;
/** Рівнів яскравості: пилинки малюються пачками, по одній заливці на рівень. */
const LEVELS = 12;
/** Найбільша щільність пікселів полотна: номерів і пилу без WebGL / пилу на WebGL. */
const MAX_DPR = 1.25;
const MAX_DPR_GL = 2;
/** Телефон: екран щільніший, а фігура менша — малюємо в повній щільності й дрібнішими пилинками, щоб форма була чіткою. */
const MAX_DPR_GL_PHONE = 3;
const GRAIN_PHONE = 0.72;
/** Наскільки фігура повертається за курсором (радіани при курсорі на краю): ~0,9 — помітно, але без перекидання. */
const TURN = 0.9;
/** Швидкість, з якою показаний етап наздоганяє прокрутку (1/с): ~3 — перетікання за ~1 с. */
const STAGE_EASE = 3;
/** Те саме на телефоні, без перельоту й ривка на старті: ~4 — перетікання трохи довше за секунду. */
const STAGE_SPRING = 3.4;
/** Площина фокуса (глибина фігури, де пил найрізкіший): трохи ближче до глядача за центр. */
const FOCUS = -0.15;
/** Радіус «вітру» курсора, px. */
const WIND_RADIUS = 140;
/** Радіус «вітру» пальця: фігура на телефоні менша, інакше дотик розвіював би її всю. */
const WIND_RADIUS_PHONE = 80;
/** Сила, з якою вітер розштовхує пил: палець закриває собою фігуру, тож на телефоні сильніше. */
const WIND_PUSH = 4;
const WIND_PUSH_PHONE = 8;
/** Те саме для відеокарти: на скільки px розступається пил у точці пальця. */
const WIND_REACH = 46;
/** Телефон: на такій відстані від країв блоку вільний пил тане, щоб не обриватися рівною лінією, px. */
const EDGE = 110;
/** Скільки палець має постояти на місці, щоб пил розступився, мс. */
const HOLD = 180;
/** Поворот фігури за пальцем на телефоні: частка від повороту за курсором. */
const TURN_PHONE = 0.5;
/** Відстань камери (у розмірах фігури): менше — сильніша перспектива. */
const CAMERA = 2.9;
/** Глибина фігури для перспективи: більше — ближні частини сильніше «виходять» з екрана. */
const DEPTH = 1.1;
/** Вільних пилинок довкола фігури (лише з WebGL): великі розмиті перед нею й дрібні далеко позаду. */
const FIELD_WIDE = 260;
const FIELD_PHONE = 200;
/** Телефон: вільний пил розкиданий вище й нижче фігури, під заголовком і назвою кроку, — усе в одному просторі. */
const FIELD_TALL = 2.3;

const TAU = Math.PI * 2;
const rnd = Math.random;

/** Точка поверхні: позиція й нормаль. */
type Point = [number, number, number, number, number, number];
/** Поверхня: площа (щоб пил ліг рівномірно) і генератор точок. */
type Surface = [number, () => Point];
/** Рух частини фігури в часі: кут навколо осі Y і зсув. */
type Motion = (t: number) => [number, number, number, number];

const unit = (): [number, number, number] => {
  const z = rnd() * 2 - 1;
  const a = rnd() * TAU;
  const s = Math.sqrt(1 - z * z);
  return [Math.cos(a) * s, z, Math.sin(a) * s];
};

const sphere = (cx: number, cy: number, cz: number, r: number): Surface => [
  4 * Math.PI * r * r,
  () => {
    const u = unit();
    return [cx + u[0] * r, cy + u[1] * r, cz + u[2] * r, ...u];
  },
];

/** Таблетка: циліндр із півкулями, вертикальна. */
const pill = (cx: number, cy: number, cz: number, r: number, h: number): Surface => [
  2 * Math.PI * r * h + 4 * Math.PI * r * r,
  () => {
    if (rnd() < h / (h + 2 * r)) {
      const a = rnd() * TAU;
      return [cx + Math.cos(a) * r, cy + (rnd() - 0.5) * h, cz + Math.sin(a) * r, Math.cos(a), 0, Math.sin(a)];
    }
    const u = unit();
    const off = u[1] < 0 ? -h / 2 : h / 2;
    return [cx + u[0] * r, cy + off + u[1] * r, cz + u[2] * r, ...u];
  },
];

/** Пластина із заокругленими ребрами (rr) — м'яка, як на референсі. */
const slab = (cx: number, cy: number, cz: number, w: number, h: number, d: number, rr: number): Surface => [
  2 * (w * h + h * d + w * d),
  () => {
    const u = unit();
    const ex = w / 2 - rr, ey = h / 2 - rr, ez = d / 2 - rr;
    const ax = Math.abs(u[0]), ay = Math.abs(u[1]), az = Math.abs(u[2]);
    const m = Math.max(ax, ay, az);
    const px = ax === m ? Math.sign(u[0]) * ex : (rnd() * 2 - 1) * ex;
    const py = ay === m ? Math.sign(u[1]) * ey : (rnd() * 2 - 1) * ey;
    const pz = az === m ? Math.sign(u[2]) * ez : (rnd() * 2 - 1) * ez;
    const face: [number, number, number] =
      ax === m ? [Math.sign(u[0]), 0, 0] : ay === m ? [0, Math.sign(u[1]), 0] : [0, 0, Math.sign(u[2])];
    // Частина точок — на заокругленні ребер.
    const n = rnd() < 0.25 ? u : face;
    return [cx + px + n[0] * rr, cy + py + n[1] * rr, cz + pz + n[2] * rr, ...n];
  },
];

/** Тор: «xy» — дивиться на глядача, «xz» — лежить (орбіта). weight — власна вага для тонких кілець. */
const torus = (cx: number, cy: number, cz: number, R: number, r: number, plane: "xy" | "xz", weight?: number): Surface => [
  weight ?? 4 * Math.PI * Math.PI * R * r,
  () => {
    const a = rnd() * TAU, b = rnd() * TAU, c = Math.cos(b);
    const u = Math.cos(a) * (R + r * c), v = Math.sin(a) * (R + r * c), q = r * Math.sin(b);
    const nu = Math.cos(a) * c, nv = Math.sin(a) * c, nq = Math.sin(b);
    return plane === "xy" ? [cx + u, cy + v, cz + q, nu, nv, nq] : [cx + u, cy + q, cz + v, nu, nq, nv];
  },
];

const still: Motion = () => [0, 0, 0, 0];
/** Сила погойдування частин фігур (1 — як задумано в SHAPES): трохи м'якше, щоб рух був спокійним. */
const BOB = 1;
const bob = (amp: number, speed: number, phase: number): Motion => (t) => [0, 0, Math.sin(t * speed + phase) * amp * BOB, 0];
const orbit = (speed: number, phase: number): Motion => (t) => [t * speed + phase, 0, Math.sin(t * speed * 2 + phase) * 0.03, 0];
const spin = (speed: number): Motion => (t) => [t * speed, 0, 0, 0];

/** Свій образ для кожного кроку: частини (поверхня + номер руху) і рухи частин. */
const SHAPES: { motions: Motion[]; parts: [Surface, number][] }[] = [
  {
    // 1 Розмова — двоє «людей»-таблеток, між ними хвилі-кола розмови.
    motions: [bob(0.035, 1.1, 0), bob(0.035, 1.1, 1.6), still],
    parts: [
      [sphere(-0.45, -0.62, 0, 0.2), 0],
      [pill(-0.45, 0.25, 0, 0.21, 0.62), 0],
      [sphere(0.45, -0.42, 0.05, 0.17), 1],
      [pill(0.45, 0.33, 0.05, 0.19, 0.46), 1],
      [torus(0, -0.2, 0.35, 0.55, 0.006, "xy", 0.25), 2],
      [torus(0, -0.2, 0.35, 0.85, 0.006, "xy", 0.32), 2],
      [torus(0, -0.2, 0.35, 1.15, 0.006, "xy", 0.4), 2],
    ],
  },
  {
    // 2 Аналіз — ядро й супутники на своїх орбітах: ринок навколо клієнта.
    motions: [spin(0.15), orbit(0.55, 0), orbit(0.38, 2), orbit(0.27, 4), still],
    parts: [
      [sphere(0, 0, 0, 0.36), 0],
      [sphere(0.62, 0, 0, 0.11), 1],
      [sphere(0.9, 0, 0, 0.15), 2],
      [sphere(1.15, 0, 0, 0.09), 3],
      [torus(0, 0, 0, 0.62, 0.005, "xz", 0.3), 4],
      [torus(0, 0, 0, 0.9, 0.005, "xz", 0.4), 4],
      [torus(0, 0, 0, 1.15, 0.005, "xz", 0.5), 4],
    ],
  },
  {
    // 3 Структура — три м'які пластини-шари, що дихають, розходячись і сходячись.
    motions: [bob(0.07, 0.9, 0), bob(0.035, 0.9, 0.3), bob(0.07, 0.9, Math.PI)],
    parts: [
      [slab(-0.1, -0.52, -0.1, 1.25, 0.14, 0.85, 0.06), 0],
      [slab(0, 0, 0, 1.25, 0.14, 0.85, 0.06), 1],
      [slab(0.1, 0.52, 0.1, 1.25, 0.14, 0.85, 0.06), 2],
    ],
  },
  {
    // 4 Дизайн — екран і телефон, що пливе перед ним; між ними — кнопка-куля.
    motions: [still, bob(0.05, 1, 0), bob(0.04, 1.4, 1)],
    parts: [
      [slab(-0.25, -0.1, 0, 1.4, 0.95, 0.1, 0.05), 0],
      [slab(0.68, 0.3, 0.4, 0.42, 0.86, 0.09, 0.07), 1],
      [sphere(-0.05, 0.6, 0.45, 0.09), 2],
    ],
  },
  {
    // 5 Передача — товсте кільце обертається довкола кулі: усе зібрано й передано.
    motions: [spin(0.6), bob(0.03, 1.2, 0)],
    parts: [
      [torus(0, 0, 0, 0.6, 0.15, "xy"), 0],
      [sphere(0, 0, 0, 0.27), 1],
    ],
  },
];

const norm = (v: number[]) => {
  const m = Math.hypot(...v);
  return v.map((x) => x / m);
};
/** Світло зверху зліва, трохи від глядача; напрям блиску — між світлом і камерою (−z). */
const LIGHT = norm([-0.55, -0.75, -0.7]);
const SHINE = norm([LIGHT[0], LIGHT[1], LIGHT[2] - 1]);
const smooth = (t: number) => t * t * (3 - 2 * t);
/** М'якша крива (smootherstep): ще плавніший старт і зупинка — для перельоту пилу між фігурами. */
const soft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/**
 * Декоративний шар блоку «Процес» (`aria-hidden`): від `desk` ліворуч під заголовком, на телефоні (`pin-phone`) між текстом і кроками —
 * великі номери кроків «барабаном» (поточний яскравий, сусіди менші й тьмяні) і для кожного
 * кроку своя легка об'ємна фігура з пилу: двоє «людей» і кола розмови, ядро з супутниками на
 * орбітах, три пластини-шари, екран і телефон, кільце довкола кулі. Частини рухаються самі,
 * світло дає блиск і світлий контур, курсор чи палець розносить пил, і він повертається. Етап — з
 * `data-stage` доріжки (`[data-process-track]`), яку пише ProcessMatter; між етапами пил
 * пересипається з фігури у фігуру. Клік по номеру веде до кроку. Полотно — на весь блок
 * (батькові потрібні `relative` і `isolate`). Анімується, лише поки блок на екрані; з вимкненими
 * анімаціями прихований.
 *
 * Пил малює відеокарта (dustGL.ts): м'які круглі пилинки, що сяють там, де пил густий, і глибина
 * різкості — дальні й ближні пилинки більші й розмиті. Без WebGL пил малюється на тому самому полотні,
 * що й номери, квадратиками. Стан пилинок — у typed-масивах: за кадр нічого не створюється, тож
 * збирач сміття не дає ривків.
 */
export function ProcessStages({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const section = canvas?.closest("section");
    if (!canvas || !ctx || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const color = getComputedStyle(canvas).getPropertyValue("--color-canvas").trim();
    // Пил — на відеокарті (м'які круглі пилинки, глибина різкості, сяйво); без WebGL — на цьому полотні.
    // Колір пилу — світло-сірий `line`, не чисто білий: м'якше на чорному тлі.
    const dustColor = getComputedStyle(canvas).getPropertyValue("--color-line").trim() || color;
    const dust = glRef.current ? createDustGL(glRef.current, dustColor) : null;
    const phone = window.matchMedia("(width < 64rem)").matches;
    const COUNT = dust ? COUNT_GL : COUNT_2D;
    const FIELD = phone ? FIELD_PHONE : FIELD_WIDE;
    const windRadius = phone ? WIND_RADIUS_PHONE : WIND_RADIUS;
    const maxDpr = phone ? MAX_DPR_GL_PHONE : MAX_DPR_GL;
    const grainSize = phone ? GRAIN_PHONE : 1;
    // Коли зменшувати кількість пилу: на телефоні пізніше й менше, інакше фігура помітно рідшає.
    const budget = phone ? 10 : 7, least = COUNT * (phone ? 0.6 : 0.4);
    const push = phone ? WIND_PUSH_PHONE : WIND_PUSH;
    const data = new Float32Array((COUNT + FIELD) * STRIDE);
    // Вільний пил для глибини: x, y, z і фаза дрейфу. 70% — перед фігурою (ближче до глядача), решта — далеко позаду.
    const field = new Float32Array(FIELD * 4);
    for (let j = 0; j < FIELD; j++) {
      const near = rnd() < 0.7;
      field[j * 4] = (rnd() * 2 - 1) * (near ? 2.4 : 3);
      field[j * 4 + 1] = (rnd() * 2 - 1) * (near ? 1.6 : 2) * (phone ? FIELD_TALL : 1);
      field[j * 4 + 2] = near ? -0.7 - rnd() * 0.9 : 1.2 + rnd() * 2;
      field[j * 4 + 3] = rnd() * TAU;
    }
    const font = getComputedStyle(canvas).fontFamily;
    const track = section.closest<HTMLElement>("[data-process-track]");
    const heading = section.querySelector("h2");
    const steps = () => [...section.querySelectorAll("li")];

    // Точки всіх форм: позиція й нормаль (по 6 чисел) і номер руху частини.
    const points = SHAPES.map(() => new Float32Array(COUNT * 6));
    const motionOf = SHAPES.map(() => new Uint8Array(COUNT));
    SHAPES.forEach((shape, s) => {
      const total = shape.parts.reduce((sum, [surface]) => sum + surface[0], 0);
      for (let i = 0; i < COUNT; i++) {
        let r = rnd() * total;
        let pick = shape.parts[0];
        for (const part of shape.parts) {
          if ((r -= part[0][0]) <= 0) {
            pick = part;
            break;
          }
        }
        points[s].set(pick[0][1](), i * 6);
        motionOf[s][i] = pick[1];
      }
    });
    // Телефон: фігуру рахує відеокарта (processGL.ts), процесор вільний для прокрутки. Не вийшло — як на комп'ютері.
    const scene =
      phone && dust && glRef.current
        ? createProcessGL(glRef.current, { points, parts: motionOf, color: hexToRgb(dustColor), light: LIGHT, shine: SHINE, camera: [CAMERA, DEPTH, FOCUS, GRAIN_PHONE] })
        : null;
    const partsA = createParts(), partsB = createParts();
    // Назви кроків, що розсипаються на пил: де стоять (без зсуву стрічки) і яка завширшки кожна.
    const shared = scene && track ? processScene(track) : null;
    let labels: { x: number; y: number; width: number }[] = [], sampled = "";
    // Вітер пальця для відеокарти: точка м'яко доганяє палець, сила плавно наростає й спадає.
    const wind = { x: 0, y: 0, power: 0 };

    // Поточні рухи частин: cos і sin кута, зсув x, y, z.
    const motionNow = SHAPES.map((shape) => shape.motions.map(() => new Float32Array(5)));

    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const vx = new Float32Array(COUNT);
    const vy = new Float32Array(COUNT);
    // Кожна пилинка переходить у свій момент — фігура перетікає, а не перемикається.
    // Затримка старту пилинки в переході (частка шляху між кроками): стартують поступово, у перших 35% шляху.
    const delay = new Float32Array(COUNT).map(() => rnd() * 0.35);
    const grain = new Float32Array(COUNT).map(() => 0.85 + rnd() * 0.3);
    const size = new Float32Array(COUNT);
    const buckets = Array.from({ length: LEVELS }, () => new Uint16Array(COUNT));
    const counts = new Uint16Array(LEVELS);
    const from = new Float32Array(6);
    const to = new Float32Array(6);

    /** Точка i форми s з урахуванням руху її частини. */
    const place = (s: number, i: number, out: Float32Array) => {
      const o = i * 6, p = points[s], m = motionNow[s][motionOf[s][i]];
      const c = m[0], sn = m[1];
      out[0] = p[o] * c + p[o + 2] * sn + m[2];
      out[1] = p[o + 1] + m[3];
      out[2] = -p[o] * sn + p[o + 2] * c + m[4];
      out[3] = p[o + 3] * c + p[o + 5] * sn;
      out[4] = p[o + 4];
      out[5] = -p[o + 3] * sn + p[o + 5] * c;
    };

    let width = 0, height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dust?.resize(width, height, Math.min(window.devicePixelRatio || 1, maxDpr));
    };

    // Номери на полотні — для кліку: де кожен стоїть зараз.
    const numbers: { index: number; x: number; y: number; w: number; h: number }[] = [];
    const hitNumber = (e: PointerEvent | MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      return numbers.find((n) => x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h);
    };

    // Курсор: вітер для пилу й легкий нахил фігури.
    const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, tiltX: 0, tiltY: 0 };
    // Де фігура на полотні (оновлюється щокадру): центр і радіус — щоб знати, чи курсор на ній.
    const figure = { x: 0, y: 0, r: 0 };
    /** Курсор чи палець у точці екрана: вітер для пилу й поворот фігури. */
    const blow = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      const x = clientX - r.left, y = clientY - r.top;
      // Щойно з'явився (наведення чи дотик) — швидкості ще немає, інакше пил рвонув би на весь екран.
      if (pointer.x > -1e3) {
        pointer.vx += x - pointer.x;
        pointer.vy += y - pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
      // Фігура повертається туди, де курсор. Коли курсор на самій фігурі — поворот не змінюється,
      // там курсор лише розвіює пил.
      const fx = x - figure.x, fy = y - figure.y;
      if (fx * fx + fy * fy > figure.r * figure.r) {
        const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));
        // Знак мінус: так передній бік фігури повертається до курсора, а не від нього.
        const turn = phone ? TURN * TURN_PHONE : TURN;
        pointer.tiltX = -clamp1(fx / (width * 0.45)) * turn;
        pointer.tiltY = clamp1(fy / (height * 0.45)) * turn * 0.6;
      }
    };
    const onMove = (e: PointerEvent) => {
      // Палець — окремо (onTouch): коли сторінка гортається, браузер перестає слати pointermove.
      if (e.pointerType === "touch") return;
      blow(e.clientX, e.clientY);
      // Над номером — курсор-рука, як над посиланням.
      section.style.cursor = hitNumber(e) ? "pointer" : "";
    };
    /**
     * Палець: гортання сторінки фігуру не чіпає (інакше вона смикалася б щоразу, коли гортаєш). Пил розступається,
     * лише коли палець веде вбік або стоїть на місці.
     */
    const touch = { x: 0, y: 0, mode: "wait" as "wait" | "blow" | "scroll", timer: 0 };
    const onTouchStart = (e: TouchEvent) => {
      const { clientX, clientY } = e.touches[0];
      touch.x = clientX;
      touch.y = clientY;
      touch.mode = "wait";
      window.clearTimeout(touch.timer);
      touch.timer = window.setTimeout(() => {
        if (touch.mode !== "wait") return;
        touch.mode = "blow";
        blow(touch.x, touch.y);
      }, HOLD);
    };
    const onTouchMove = (e: TouchEvent) => {
      const { clientX, clientY } = e.touches[0];
      const dx = Math.abs(clientX - touch.x), dy = Math.abs(clientY - touch.y);
      if (touch.mode === "wait" && Math.max(dx, dy) > 8) touch.mode = dx > dy ? "blow" : "scroll";
      // Палець стояв, а потім почав гортати.
      if (touch.mode === "blow" && dy > 24 && dy > dx) {
        touch.mode = "scroll";
        onLeave();
      }
      if (touch.mode === "blow") blow(clientX, clientY);
    };
    const onTouchEnd = () => {
      window.clearTimeout(touch.timer);
      onLeave();
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e4;
      pointer.tiltX = pointer.tiltY = 0;
      section.style.cursor = "";
    };
    const onClick = (e: MouseEvent) => {
      const hit = hitNumber(e);
      if (hit) scrollToStep(canvas, hit.index);
    };

    let time = 0, last = performance.now(), frame = 0, visible = false, rotY = 0, rotX = 0;
    // Етап, який показуємо: плавно наздоганяє етап прокрутки, тож перетікання з фігури у фігуру видно
    // навіть за швидкої прокрутки (≈1 с), а не проскакує за кадр.
    let shown = -1;
    /** Телефон: швидкість зміни етапу — рух м'яко починається й м'яко зупиняється. */
    let pace = 0;

    /**
     * Розмітка сцени. Міряємо її не щокадру, а лише коли вона могла змінитися (прокрутка, зміна розміру):
     * читання розмітки в кадрі одразу після чужих змін стилів (стрічка кроків) змушує браузер
     * перераховувати сторінку посеред кадру — на слабших комп'ютерах це й дає ривки.
     */
    let boxTop = 0, column = 0, numberX = 0, textBottom = -1, stepsTop = -1, stepCount = steps().length;
    const layout = () => {
      const box = section.getBoundingClientRect();
      const text = (heading?.nextElementSibling ?? heading)?.getBoundingClientRect();
      const list = steps();
      stepCount = list.length;
      boxTop = box.top;
      column = (list[0]?.getBoundingClientRect().left ?? box.left + width / 2) - box.left;
      numberX = (heading?.getBoundingClientRect().left ?? box.left) - box.left;
      textBottom = text ? text.bottom - box.top : -1;
      // Кроки під текстом, а не праворуч (телефон): фігурі лишається смуга між ними.
      const stepsBox = section.querySelector("[data-process-steps]")?.getBoundingClientRect();
      stepsTop = stepsBox && text && stepsBox.top >= text.bottom ? stepsBox.top - box.top : -1;
      // Лише коли блок уже на екрані: малювати літери під час завантаження сторінки ні до чого.
      if (scene && shared && visible && stepsTop >= 0) {
        const buttons = list.map((li) => li.querySelector("button")).filter((button) => button !== null);
        const rects = buttons.map((button) => button.getBoundingClientRect());
        labels = rects.map((r) => ({ x: r.left - box.left, y: r.top - box.top - shared.shift, width: r.width }));
        // Літери читаємо з полотна лише тоді, коли назви змінили розмір чи шрифт.
        const key = rects.map((r) => `${r.width.toFixed(1)}×${r.height.toFixed(1)}`).join() + document.fonts?.status;
        if (key !== sampled) {
          sampled = key;
          scene.setTexts(buttons.map((button) => sampleText(button, TEXT_COUNT)));
        }
      }
    };
    const onScroll = () => {
      // На телефоні фігура стоїть у своїй смузі й від прокрутки не залежить.
      if (stepsTop >= 0) return;
      boxTop = section.getBoundingClientRect().top;
    };

    /**
     * Скільки пилинок рахуємо. Якщо кадр рахується довго (слабкий комп'ютер, батарея), пилу менше —
     * рівномірно по всій фігурі, бо порядок пилинок випадковий; щойно стає легше, пил повертається.
     */
    let active = COUNT, cost = 0;

    const tick = (now: number) => {
      const started = performance.now();
      const k = Math.min(now - last, 50) / (1000 / 60); // 1 = один кадр при 60 к/с
      last = now;
      time += k / 60;

      // Сцена — ліва колонка під текстом, посередині видимої частини блоку.
      const box = { top: boxTop };
      const list = { length: stepCount };
      const top = (textBottom >= 0 ? textBottom : height * 0.25) + 40;
      const stacked = stepsTop >= 0;
      const scale = stacked ? Math.min(width * 0.28, (stepsTop - textBottom) * 0.42, 190) : Math.min(column * 0.26, (height - top) * 0.32, 210);
      const visibleMid = (Math.max(0, -box.top) + Math.min(height, window.innerHeight - box.top)) / 2 + (height - top) * 0.08;
      // Телефон: фігура сама посередині смуги між текстом і кроками (номерів на телефоні немає).
      const cx = stacked ? width / 2 : column * 0.6;
      const cy = stacked ? (textBottom + stepsTop) / 2 : Math.max(top + scale * 1.15, Math.min(height - scale * 1.15, visibleMid));
      figure.x = cx;
      figure.y = cy;
      figure.r = scale * 1.25;

      // Повільне похитування й нахил за курсором — видно, що фігура об'ємна.
      // Повільне похитування (видно, що фігура об'ємна) і нахил за курсором.
      // Фігура живе сама: повільно повертається туди-сюди й ледь кивається (дві неспівпадні хвилі —
      // рух не повторюється механічно). Курсор додає поворот у свій бік поверх цього.
      const idleY = Math.sin(time * 0.25) * 0.45 + Math.sin(time * 0.11 + 1.3) * 0.2;
      const idleX = Math.sin(time * 0.2 + 0.7) * 0.12;
      rotY += (0.25 + idleY + pointer.tiltX - rotY) * 0.04 * k;
      rotX += (-0.3 + idleX + pointer.tiltY - rotX) * 0.04 * k;
      const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);

      // Телефон: етап цілий, тож фігура завжди перетікає до кінця, а не зависає розсипаною між кроками.
      const target = Math.min(SHAPES.length - 1, Math.max(0, parseFloat((stacked ? track?.dataset.step : track?.dataset.stage) ?? "0") || 0));
      if (shown < 0) shown = target;
      if (stacked) {
        const dt = k / 60;
        pace += (STAGE_SPRING * STAGE_SPRING * (target - shown) - 2 * STAGE_SPRING * pace) * dt;
        shown = Math.max(0, Math.min(SHAPES.length - 1, shown + pace * dt));
      } else shown += (target - shown) * (1 - Math.exp(-STAGE_EASE * (k / 60)));
      if (Math.abs(target - shown) < 0.0005 && Math.abs(pace) < 0.001) {
        shown = target;
        pace = 0;
      }
      const stage = shown;
      if (shared) {
        // Напрям переходу вибираємо на його початку: якщо палець передумав, пил вертається тією ж дорогою.
        if (Number.isInteger(shared.shown) || Math.floor(shared.shown) !== Math.floor(shown)) shared.dir = pace < 0 ? -1 : 1;
        shared.shown = shown;
      }
      const a = Math.floor(stage), b = Math.min(SHAPES.length - 1, a + 1), f = stage - a;
      for (const s of a === b ? [a] : [a, b]) {
        SHAPES[s].motions.forEach((motion, j) => {
          const [angle, dx, dy, dz] = motion(time);
          const m = motionNow[s][j];
          m[0] = Math.cos(angle);
          m[1] = Math.sin(angle);
          m[2] = dx;
          m[3] = dy;
          m[4] = dz;
        });
      }

      counts.fill(0);
      let drawn = 0;
      const wind2 = windRadius * windRadius;
      const settle = Math.pow(0.9, k);
      for (let i = 0; i < (scene ? 0 : active); i++) {
        // Кожна пилинка летить 0,55 шляху м'якою кривою (плавний старт і зупинка): перетікання триває майже
        // весь шлях між кроками, фігура готова на 0,9 шляху.
        const m = soft(Math.max(0, Math.min(1, (f - delay[i]) / 0.55)));
        place(a, i, from);
        if (m > 0) place(b, i, to);
        else to.set(from);
        // Під час переходу пилинки злітають трохи вгору й убік — пил «пересипається».
        const lift = Math.sin(m * Math.PI) * 0.18;
        const x = from[0] + (to[0] - from[0]) * m + Math.sin(i * 3.7) * lift;
        const y = from[1] + (to[1] - from[1]) * m - lift * 0.6;
        const z = from[2] + (to[2] - from[2]) * m + Math.cos(i * 5.1) * lift;
        const nx = from[3] + (to[3] - from[3]) * m, ny = from[4] + (to[4] - from[4]) * m, nz = from[5] + (to[5] - from[5]) * m;

        // Поворот навколо Y, потім X; перспектива.
        const x1 = x * cY + z * sY;
        let z1 = -x * sY + z * cY;
        const y1 = y * cX - z1 * sX;
        z1 = y * sX + z1 * cX;
        const n1 = nx * cY + nz * sY;
        let n3 = -nx * sY + nz * cY;
        const n2 = ny * cX - n3 * sX;
        n3 = ny * sX + n3 * cX;
        // Сильна перспектива: ближні частини помітно більші, ніби виходять з екрана.
        const persp = CAMERA / Math.max(CAMERA * 0.35, CAMERA + z1 * DEPTH);
        const X = cx + x1 * scale * persp, Y = cy + y1 * scale * persp;

        // Пил тримає форму жорстко, як тверде тіло (без «желе»): позиція — точка фігури плюс зсув від
        // вітру курсора (vx, vy). Зсув плавно згасає без коливань: розвіяний пил просто повертається.
        const mx = X + vx[i] - pointer.x, my = Y + vy[i] - pointer.y, m2 = mx * mx + my * my;
        if (m2 < wind2) {
          const md = Math.sqrt(m2) || 1, q = (1 - md / windRadius) ** 2;
          vx[i] += (pointer.vx * 0.35 + (mx / md) * push) * q * k;
          vy[i] += (pointer.vy * 0.35 + (my / md) * push) * q * k;
        }
        vx[i] *= settle;
        vy[i] *= settle;
        px[i] = X + vx[i];
        py[i] = Y + vy[i];

        // Світло: розсіяне, блиск, світлий контур по краю; задній бік ледь видно, дальнє тьмяніше.
        const nl = Math.sqrt(n1 * n1 + n2 * n2 + n3 * n3) || 1, ux = n1 / nl, uy = n2 / nl, uz = n3 / nl;
        const diffuse = Math.max(0, ux * LIGHT[0] + uy * LIGHT[1] + uz * LIGHT[2]);
        // Степені множенням, а не Math.pow: у циклі на 11 000 пилинок це помітно швидше.
        const s1 = Math.max(0, ux * SHINE[0] + uy * SHINE[1] + uz * SHINE[2]);
        const s2 = s1 * s1, s4 = s2 * s2, s16 = s4 * s4 * s4 * s4;
        const shine = s16 * s4 * s2;
        const r1 = 1 - Math.abs(uz);
        const rim = r1 * r1 * r1;
        const front = uz < 0.15 ? 1 : 0.14;
        const depth = Math.max(0.45, Math.min(1, 1.15 - z1 * 0.5));
        const alpha = Math.min(1, (0.06 + 0.62 * diffuse + 0.9 * shine + 0.38 * rim) * front * depth * grain[i]);
        if (dust) {
          // Без різких порогів: пилинка на краю фігури плавно тьмяніє, переходячи на задній бік, а у відблиску
          // плавно більшає. Інакше, коли фігура повертається, пилинки «блимають» і край ніби тремтить.
          const frontSoft = 0.14 + 0.86 * smooth(Math.max(0, Math.min(1, (0.35 - uz) / 0.4)));
          const glint = 1 + 0.3 * smooth(Math.max(0, Math.min(1, (shine - 0.2) / 0.4)));
          // Глибина різкості: що далі від площини фокуса, то більша й м'якша пилинка.
          const blur = Math.max(0, Math.min(1, (Math.abs(z1 - FOCUS) - 0.25) * 0.7));
          const o = drawn++ * STRIDE;
          data[o] = px[i];
          data[o + 1] = py[i];
          // Пилинки у фокусі дрібні й чіткі; розмір трохи різний, як у справжнього пилу.
          data[o + 2] = (1.7 + persp * 0.9) * (0.8 + grain[i] * 0.35) * glint * grainSize;
          // Яскравіше, ніж на 2D-полотні, і з невеликою основою: на чорному тлі видно й тіньовий бік.
          data[o + 3] = Math.min(1, (0.05 + 0.55 * diffuse + 0.5 * shine + 0.22 * rim) * frontSoft * depth * grain[i] * 1.45 + 0.05);
          data[o + 4] = blur;
          continue;
        }
        const level = Math.min(LEVELS - 1, Math.floor(alpha * LEVELS));
        size[i] = (0.9 + persp * 0.55) * (shine > 0.4 ? 1.35 : 1);
        if (level > 0) buckets[level][counts[level]++] = i;
      }

      if (!scene) ctx.clearRect(0, 0, width, height);
      if (dust) {
        // Вільний пил: перед фігурою — великі розмиті плями (як світло на фото з малою глибиною різкості),
        // позаду — дрібний розмитий пил. Повільно дрейфує й повертається разом зі сценою.
        for (let j = 0; j < FIELD; j++) {
          const q = j * 4;
          const x = field[q] + Math.sin(time * 0.12 + field[q + 3]) * 0.12;
          const y = field[q + 1] + Math.cos(time * 0.09 + field[q + 3] * 1.7) * 0.08;
          const z = field[q + 2];
          const x1 = x * cY + z * sY;
          let z1 = -x * sY + z * cY;
          const y1 = y * cX - z1 * sX;
          z1 = y * sX + z1 * cX;
          const zz = CAMERA + z1 * DEPTH;
          if (zz < CAMERA * 0.25) continue;
          const persp = CAMERA / zz;
          const X = cx + x1 * scale * persp, Y = cy + y1 * scale * persp;
          if (X < -80 || X > width + 80 || Y < -80 || Y > height + 80) continue;
          const near = z1 < 0;
          const o = drawn++ * STRIDE;
          data[o] = X;
          data[o + 1] = Y;
          data[o + 2] = near ? 2.2 * persp : 1.2 * persp + 0.6;
          const edge = scene ? smooth(Math.max(0, Math.min(1, (Math.min(Y, height - Y) - 12) / EDGE))) : 1;
          data[o + 3] = (near ? 0.6 : 0.22) * edge;
          data[o + 4] = near ? 1 : 0.7;
        }
        dust.draw(data, drawn);
        if (scene) {
          for (const [s, out] of [[a, partsA], [b, partsB]] as const) {
            motionNow[s].forEach((m, j) => {
              out[j * 4] = m[0];
              out[j * 4 + 1] = m[1];
              out[j * 4 + 2] = m[2];
              out[j * 4 + 3] = m[3];
            });
          }
          const touching = pointer.x > -1e3;
          if (touching && wind.power < 0.02) {
            wind.x = pointer.x;
            wind.y = pointer.y;
          }
          if (touching) {
            wind.x += (pointer.x - wind.x) * 0.3 * k;
            wind.y += (pointer.y - wind.y) * 0.3 * k;
          }
          wind.power += ((touching ? 1 : 0) - wind.power) * (touching ? 0.18 : 0.07) * k;
          const forward = !shared || shared.dir > 0, leaving = forward ? a : b, label = labels[leaving];
          scene.draw({
            a, b, mix: f, partsA, partsB,
            text:
              shared && label && f > 0
                ? { index: leaving, x: label.x, y: label.y + shared.shift, width: label.width, time: forward ? f : 1 - f, into: forward ? "b" : "a" }
                : undefined,
            turn: [cY, sY, cX, sX],
            place: [cx, cy, scale],
            wind: [wind.x, wind.y, windRadius, wind.power * WIND_REACH],
            width, height,
            dpr: Math.min(window.devicePixelRatio || 1, maxDpr),
          });
        }
      }
      ctx.fillStyle = color;
      for (let level = 1; level < LEVELS; level++) {
        const n = counts[level];
        if (!n) continue;
        const bucket = buckets[level];
        ctx.globalAlpha = (level + 0.5) / LEVELS;
        ctx.beginPath();
        for (let j = 0; j < n; j++) {
          const i = bucket[j];
          ctx.rect(px[i], py[i], size[i], size[i]);
        }
        ctx.fill();
      }

      // Номери «барабаном»: поточний великий і яскравий, сусіди менші, тьмяніші й трохи праворуч.
      const fontSize = scale * 0.95, gap = fontSize * 1.05;
      ctx.textBaseline = "middle";
      numbers.length = 0;
      // На телефоні великих номерів немає: місця мало, і вони сперечалися б із фігурою.
      for (let n = 0; n < (stacked ? 0 : list.length); n++) {
        const d = n - stage, ad = Math.abs(d);
        if (ad > 2.2) continue;
        const sc = 1 - Math.min(1, ad) * 0.45;
        const label = String(n + 1).padStart(2, "0");
        const nx = numberX + Math.min(ad, 1) * fontSize * 0.15;
        const ny = cy + d * gap * (0.75 + 0.25 * sc);
        ctx.globalAlpha = Math.max(0, 1 - ad * 0.85) * 0.92 + 0.08 * Math.max(0, 1 - ad / 2.2);
        ctx.font = `700 ${Math.round(fontSize * sc)}px ${font}`;
        ctx.fillText(label, nx, ny);
        numbers.push({ index: n, x: nx, y: ny - fontSize * sc * 0.5, w: ctx.measureText(label).width, h: fontSize * sc });
      }
      ctx.globalAlpha = 1;

      // Вітер швидко стихає, коли миша зупиняється.
      pointer.vx *= 0.5;
      pointer.vy *= 0.5;

      // Середній час кадру: довше за межу (7 мс, телефон 10) — менше пилу, удвічі коротше — більше (не менше 40%, телефон 60%).
      cost = cost * 0.9 + (performance.now() - started) * 0.1;
      if (cost > budget && active > least) active = Math.max(Math.round(least), Math.round(active * 0.92));
      else if (cost < budget / 2 && active < COUNT) active = Math.min(COUNT, Math.round(active * 1.03) + 1);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    resize();
    layout();
    const ro = new ResizeObserver(() => {
      resize();
      layout();
    });
    ro.observe(canvas);
    ro.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });
    // Шрифт заголовка може довантажитися пізніше — тоді текст змінює висоту.
    document.fonts?.ready.then(layout);
    // Анімуємо, лише поки блок на екрані (і поки полотно не сховане на вузькому екрані).
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && canvas.clientWidth > 0;
      if (visible && !labels.length) layout();
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    section.addEventListener("touchstart", onTouchStart, { passive: true });
    section.addEventListener("touchmove", onTouchMove, { passive: true });
    section.addEventListener("touchend", onTouchEnd);
    section.addEventListener("touchcancel", onTouchEnd);
    section.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("touchstart", onTouchStart);
      section.removeEventListener("touchmove", onTouchMove);
      section.removeEventListener("touchend", onTouchEnd);
      section.removeEventListener("touchcancel", onTouchEnd);
      window.clearTimeout(touch.timer);
      section.removeEventListener("click", onClick);
      section.style.cursor = "";
      if (shared) shared.shown = -1;
      scene?.dispose();
      dust?.dispose();
    };
  }, []);

  const layer = ["pointer-events-none absolute inset-0 -z-10 size-full", className].filter(Boolean).join(" ");
  return (
    <>
      {/* Пил (WebGL) — під номерами. */}
      <canvas ref={glRef} aria-hidden="true" className={layer} />
      <canvas ref={canvasRef} aria-hidden="true" className={layer} />
    </>
  );
}
