"use client";

import { useEffect, useRef } from "react";
import { createDustGL, STRIDE } from "../Process/dustGL";
import { createAircraftGL } from "./aircraftGL";
import type { AircraftFrame } from "./aircraftGL";
import { AIRCRAFT_TAIL, AIRCRAFT_TIPS, buildAircraft } from "./aircraftModel";
import type { AircraftModel } from "./aircraftModel";

/** Пилинок у фігурі: з WebGL / без нього (тоді малює процесор). */
const COUNT_GL = 14000;
/** Пилинок сліду й тіні, коли саму модель малює відеокарта (aircraftGL.ts). */
const COUNT_MODEL = 5200;
const COUNT_2D = 7000;
/** Рівнів щільності: пилинки малюються пачками, по одній заливці на рівень. */
const LEVELS = 12;
/** Найбільша щільність пікселів полотна. */
const MAX_DPR = 1.25;
/** Те саме для полотна WebGL. */
const MAX_DPR_GL = 2;
/** Площина фокуса (глибина, де пил найрізкіший): корпус фігури, трохи ближче до глядача. */
const FOCUS = -0.15;
/** Вільних розмитих пилинок довкола фігури (лише з WebGL): перед нею й далеко позаду. */
const FIELD = 90;
/** Радіус «вітру» курсора, px. */
const WIND_RADIUS = 170;
/** Відстань камери (у розмірах фігури): менше — сильніша перспектива. */
const CAMERA = 2.6;
/** Розмір фігури: частка меншої сторони місця під неї (`data-matter-anchor`). */
const SIZE = 0.36;
/** Параметрів на пилинку: фігура сама вирішує, що в них зберегти. */
const P = 8;

const TAU = Math.PI * 2;
const rnd = Math.random;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** М'якша крива: плавний старт і зупинка — для перельоту пилу у фігуру. */
const soft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

type Vec = [number, number, number];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v: Vec): Vec => {
  const m = Math.hypot(...v) || 1;
  return [v[0] / m, v[1] / m, v[2] / m];
};
const area = ([a, b, c]: Vec[]) => Math.hypot(...cross(sub(b, a), sub(c, a))) / 2;

/** Вид пилинки: аркуш (видно з обох боків), ребро аркуша (густіше), вільний пил, бік об'ємного тіла. */
const SHEET = 0, EDGE = 1, LOOSE = 2, SOLID = 3;

/** Стан сцени для фігури на цей кадр. */
interface Scene {
  /** Секунди від початку. */
  time: number;
  /** Як активно людина друкує у формі (0–1, згасає за секунду-дві). */
  typing: number;
  /** Яка частка полів форми заповнена (0–1). */
  fill: number;
  /** Наскільки блок прокручено: 0 — щойно з'явився знизу, 1 — дійшли до форми. */
  scroll: number;
  /** Підготовка до відльоту після надсилання (0–1): конверт закривається, бульбашка стискається. */
  leave: number;
  /** Сам відліт після підготовки (0–1). */
  fly: number;
}

/**
 * Фігура з пилу. `setup` кладе в параметри пилинки (P чисел) усе, що їй треба; `pose` щокадру
 * пише в `out` позицію (0–2), нормаль (3–5), вид (6) і прозорість (7, 0 — сховати).
 */
interface Figure {
  /** `loose` — лише слід і тінь: сам корпус із пилу малює відеокарта. */
  setup(p: Float32Array, o: number, loose?: boolean): void;
  pose(p: Float32Array, o: number, s: Scene, out: Float32Array): void;
  /** Після надсилання фігура відлітає (інакше лишається на місці, як двоє, що злилися). */
  flies: boolean;
  /**
   * Фігура літає сама (літачок): раз на кадр рахує своє місце й поворот. Тоді сцена навколо неї не
   * хитається, лише трохи повертається за курсором, а камера дивиться згори.
   */
  fly?(s: Scene): void;
  /** Непрозорі грані фігури на цей кадр (по 9 чисел на трикутник): пил за ними не просвічує. */
  faces?: Float32Array;
  /** 3D-модель, складена з пилу (aircraftGL.ts). Місце, осі й розмір — на цей кадр. */
  mesh?: { model(): AircraftModel; pos: Vec; forward: Vec; down: Vec; right: Vec; size: number };
}

/** Точка на трикутнику; частина точок — на ребрах (вид EDGE). */
const triPoint = (tri: Vec[], p: Float32Array, o: number, edgeShare: number) => {
  const [a, b, c] = tri;
  let u = rnd(), v = rnd();
  if (u + v > 1) {
    u = 1 - u;
    v = 1 - v;
  }
  let kind = SHEET;
  if (rnd() < edgeShare) {
    kind = EDGE;
    const side = rnd();
    if (side < 0.4) v = 0;
    else if (side < 0.7) u = 0;
    else v = 1 - u;
  }
  const n = unit(cross(sub(b, a), sub(c, a)));
  for (let k = 0; k < 3; k++) p[o + k] = a[k] + (b[k] - a[k]) * u + (c[k] - a[k]) * v;
  p.set(n, o + 3);
  p[o + 6] = kind;
};

/** Точка на кулі: зміщення від центру (поверхня) і вид. */
const spherePoint = (p: Float32Array, o: number) => {
  const z = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - z * z);
  p[o] = Math.cos(a) * r;
  p[o + 1] = z;
  p[o + 2] = Math.sin(a) * r;
};

/** Точка на м'якій пластині (w×h×d, ребра заокруглені rr): позиція й нормаль. */
const slabPoint = (w: number, h: number, d: number, rr: number, p: Float32Array, o: number) => {
  const z = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - z * z);
  const u: Vec = [Math.cos(a) * s, z, Math.sin(a) * s];
  const ex = w / 2 - rr, ey = h / 2 - rr, ez = d / 2 - rr;
  // Грань вибираємо за площею, щоб пил ліг рівномірно.
  const faces = [h * d, w * d, w * h];
  let r = rnd() * (faces[0] + faces[1] + faces[2]), axis = 0;
  while ((r -= faces[axis]) > 0 && axis < 2) axis++;
  const sign = rnd() < 0.5 ? -1 : 1;
  const e: Vec = [ex, ey, ez];
  const pos: Vec = [(rnd() * 2 - 1) * ex, (rnd() * 2 - 1) * ey, (rnd() * 2 - 1) * ez];
  pos[axis] = sign * e[axis];
  let n: Vec = [0, 0, 0];
  n[axis] = sign;
  // Частина точок — на заокругленні ребер.
  if (rnd() < 0.25) n = u;
  for (let k = 0; k < 3; k++) p[o + k] = pos[k] + n[k] * rr;
  p.set(n, o + 3);
  p[o + 6] = SOLID;
};

const put = (out: Float32Array, x: number, y: number, z: number, nx: number, ny: number, nz: number, kind: number, alpha = 1) => {
  out[0] = x;
  out[1] = y;
  out[2] = z;
  out[3] = nx;
  out[4] = ny;
  out[5] = nz;
  out[6] = kind;
  out[7] = alpha;
};

/* ———————————————————— Фігури ———————————————————— */

/** Паперовий літачок: два крила й кіль, ніс праворуч; позаду — слід із пилу. */
const NOSE: Vec = [1.05, -0.05, 0];
const TAIL: Vec = [-0.85, -0.05, 0];
const PLANE_TRIS: Vec[][] = [
  [NOSE, TAIL, [-0.8, -0.16, -0.78]],
  [NOSE, TAIL, [-0.8, -0.16, 0.78]],
  [NOSE, TAIL, [-0.85, 0.34, -0.05]],
  [NOSE, TAIL, [-0.85, 0.34, 0.05]],
];
const pickTri = (tris: Vec[][]) => {
  const areas = tris.map(area);
  let r = rnd() * areas.reduce((s, x) => s + x, 0), t = 0;
  while ((r -= areas[t]) > 0 && t < tris.length - 1) t++;
  return tris[t];
};

/** Секунд на повну вісімку. */
const LAP = 12;
/** Скільки секунд слід висить у повітрі, поки розтане. */
const TRAIL = 5;
/** Точок траєкторії позаду, за якими стелиться слід, і чисел на точку: хвіст, два кінчики крил, бік і низ. */
const TRACK = 120;
const TRACK_STRIDE = 15;
/** Висота «підлоги», на яку падає тінь. */
const FLOOR = 0.95;

/** Траєкторія: об'ємна вісімка. З обох боків літачок розвертається носом до глядача, через центр летить углиб. */
const course = (t: number, out: Vec) => {
  const w = (t * TAU) / LAP + 1;
  out[0] = Math.sin(w) * 0.5 - 0.04;
  out[1] = -0.16 + Math.sin(w * 1.5 + 0.6) * 0.2;
  out[2] = Math.sin(w * 2) * 0.72;
};

/**
 * Літачок летить по-справжньому: ніс дивиться туди, куди він рухається, у поворотах він кладеться на
 * крило. Пил сліду лишається в повітрі там, де літачок пролетів, і поволі тане, тому швидкість видно з
 * самого літачка, а пил спокійний.
 */
interface Craft {
  /** Розмір (частка розміру сцени): менший за сцену, щоб було де літати. */
  size: number;
  /** Звідки сходить слід: хвіст і кінчики крил. */
  tail: Vec;
  tips: [Vec, Vec];
  /** 3D-модель; без неї — паперовий літачок із трикутників. */
  model?: () => AircraftModel;
}
const makePlane = ({ size, tail: tailAt, tips, model }: Craft): Figure => {
  // Місце літачка й осі: уперед, униз, убік.
  const pos: Vec = [0, 0, 0], F: Vec = [1, 0, 0], D: Vec = [0, 1, 0], R: Vec = [0, 0, 1];
  const a: Vec = [0, 0, 0], b: Vec = [0, 0, 0], c: Vec = [0, 0, 0];
  const track = new Float32Array(TRACK * TRACK_STRIDE);
  const faces = new Float32Array(PLANE_TRIS.length * 9);
  const H = 0.04;

  /** Місце й осі в момент t: дотична — куди летить, поперечне прискорення — наскільки кладеться на крило. */
  const aim = (t: number, s: Scene | null) => {
    course(t - H, a);
    course(t, b);
    course(t + H, c);
    for (let k = 0; k < 3; k++) {
      pos[k] = b[k];
      F[k] = c[k] - a[k];
    }
    const ax = (a[0] + c[0] - 2 * b[0]) / (H * H), az = (a[2] + c[2] - 2 * b[2]) / (H * H);
    let fl = Math.hypot(F[0], F[1], F[2]) || 1;
    F[0] /= fl;
    F[1] /= fl;
    F[2] /= fl;
    if (s && s.leave > 0) {
      // Після надсилання: плавний розворот праворуч угору й до глядача, далі — розгін геть.
      const q = smooth(s.leave), side = Math.sin(q * Math.PI) * 0.8;
      const ex = 0.8, ey = -0.5, ez = -0.33;
      const rx = -F[2], rz = F[0];
      F[0] = F[0] * (1 - q) + ex * q + rx * side;
      F[1] = F[1] * (1 - q) + ey * q;
      F[2] = F[2] * (1 - q) + ez * q + rz * side;
      fl = Math.hypot(F[0], F[1], F[2]) || 1;
      F[0] /= fl;
      F[1] /= fl;
      F[2] /= fl;
      const run = s.leave * s.leave * 0.35 + s.fly * s.fly * 6;
      pos[0] += ex * run;
      pos[1] += ey * run;
      pos[2] += ez * run * 0.35;
    }
    // Убік = уперед × униз.
    const rl = Math.hypot(F[2], F[0]) || 1;
    const rx = -F[2] / rl, rz = F[0] / rl;
    const dx = -rz * F[1], dy = rz * F[0] - rx * F[2], dz = rx * F[1];
    // Крен у бік повороту.
    const turn = ax * rx + az * rz;
    const bank = Math.max(-0.95, Math.min(0.95, Math.atan(turn * 1.5)));
    const cb = Math.cos(bank), sb = Math.sin(bank);
    D[0] = dx * cb - rx * sb;
    D[1] = dy * cb;
    D[2] = dz * cb - rz * sb;
    R[0] = rx * cb + dx * sb;
    R[1] = dy * sb;
    R[2] = rz * cb + dz * sb;
  };
  const world = (x: number, y: number, z: number, out: Float32Array, o: number) => {
    for (let k = 0; k < 3; k++) out[o + k] = pos[k] + (F[k] * x + D[k] * y + R[k] * z) * size;
  };

  return {
    flies: true,
    faces: model ? undefined : faces,
    mesh: model && { model, pos, forward: F, down: D, right: R, size },
    fly(s) {
      for (let j = 0; j < TRACK; j++) {
        aim(s.time - (j / (TRACK - 1)) * TRAIL, null);
        const o = j * TRACK_STRIDE;
        world(...tailAt, track, o);
        world(...tips[0], track, o + 3);
        world(...tips[1], track, o + 6);
        track.set(R, o + 9);
        track.set(D, o + 12);
      }
      aim(s.time, s);
      PLANE_TRIS.forEach((tri, i) => tri.forEach((v, j) => world(v[0], v[1], v[2], faces, i * 9 + j * 3)));
    },
    setup(p, o, loose) {
      const r = loose ? rnd() * 0.4 : rnd();
      if (r < 0.3) {
        // Слід: половина з хвоста, решта — завитки з кінчиків крил.
        p[o] = rnd();
        p[o + 1] = rnd() < 0.5 ? 0 : rnd() < 0.5 ? 1 : 2;
        p[o + 2] = (rnd() - 0.5) * 1.6;
        for (let k = 3; k < 6; k++) p[o + k] = rnd() + rnd() + rnd() - 1.5;
        p[o + 6] = LOOSE;
        p[o + 7] = 1;
        return;
      }
      if (r < 0.4) {
        // Тінь: точка літачка, покладена на підлогу, розмита.
        if (model) model().sample(p, o, "body");
        else triPoint(pickTri(PLANE_TRIS), p, o, 0);
        p[o + 3] = (rnd() + rnd() - 1) * 0.16;
        p[o + 4] = (rnd() + rnd() - 1) * 0.16;
        p[o + 6] = LOOSE;
        p[o + 7] = 3;
        return;
      }
      if (model) {
        model().sample(p, o, rnd() < 0.2 ? "detail" : "body");
        p[o + 6] = SOLID;
        p[o + 7] = 0;
        return;
      }
      const tri = pickTri(PLANE_TRIS), index = PLANE_TRIS.indexOf(tri);
      triPoint(tri, p, o, 0.2);
      if (index < 2 && rnd() < 0.09) {
        // Згин на крилі: від носа до задньої кромки.
        const u = rnd(), end = 0.5;
        for (let k = 0; k < 3; k++) p[o + k] = tri[0][k] + (tri[1][k] + (tri[2][k] - tri[1][k]) * end - tri[0][k]) * u;
        p[o + 6] = EDGE;
      }
      p[o + 7] = index;
    },
    pose(p, o, s, out) {
      if (p[o + 6] === LOOSE && p[o + 7] === 1) {
        // Пилинка сходить із літачка й лишається, де зійшла; лише поволі розходиться завитком і тане.
        const age = (p[o] + s.time / TRAIL) % 1;
        const at = age * (TRACK - 1), j = Math.min(TRACK - 2, Math.floor(at)), f = at - j;
        const t0 = j * TRACK_STRIDE, t1 = t0 + TRACK_STRIDE, from = p[o + 1] * 3;
        const tail = p[o + 1] === 0;
        const curl = (s.time - age * TRAIL) * 5 + p[o + 2];
        const radius = tail ? 0.02 + 0.05 * age : 0.008 + 0.075 * age;
        const cr = Math.cos(curl) * radius, cd = Math.sin(curl) * radius, loose = 0.008 + 0.06 * age;
        for (let k = 0; k < 3; k++) {
          const base = track[t0 + from + k] + (track[t1 + from + k] - track[t0 + from + k]) * f;
          out[k] = base + track[t0 + 9 + k] * cr + track[t0 + 12 + k] * cd + p[o + 3 + k] * loose;
        }
        out[6] = LOOSE;
        out[7] = Math.min(1, age * 16) * Math.pow(1 - age, 1.5) * (tail ? 0.75 : 0.6) * (1 - s.leave * 0.6);
        return;
      }
      world(p[o], p[o + 1], p[o + 2], out, 0);
      if (p[o + 6] === LOOSE) {
        // Тінь їде підлогою під літачком: що вище він, то вона блідіша й ширша.
        const high = clamp((FLOOR - out[1]) / 1.4);
        out[0] += p[o + 3] * (0.5 + high);
        out[1] = FLOOR;
        out[2] += p[o + 4] * (0.5 + high);
        out[6] = LOOSE;
        out[7] = 0.5 - high * 0.22;
        return;
      }
      for (let k = 0; k < 3; k++) out[3 + k] = F[k] * p[o + 3] + D[k] * p[o + 4] + R[k] * p[o + 5];
      out[6] = p[o + 6];
      out[7] = 1;
    },
  };
};
/** Паперовий літачок. */
const paper = makePlane({ size: 0.66, tail: [-0.85, 0, 0], tips: [[-0.8, -0.16, -0.78], [-0.8, -0.16, 0.78]] });

let aircraft: AircraftModel | undefined;
/** Гвинтовий літак із пилу (aircraftModel.ts); модель будується один раз, коли знадобилась. */
const plane = makePlane({ size: 0.69, tail: AIRCRAFT_TAIL, tips: AIRCRAFT_TIPS, model: () => (aircraft ??= buildAircraft()) });

/** Конверт: клапан дихає — повільно відкривається й закривається, з нього визирає лист. */
const envelope: Figure = {
  flies: true,
  setup(p, o) {
    const r = rnd();
    if (r < 0.55) {
      slabPoint(1.6, 1.0, 0.13, 0.04, p, o);
      p[o + 7] = 0;
    } else if (r < 0.7) {
      // Діагоналі згинів на лицьовому боці — густіший пил.
      const side = rnd() < 0.5 ? -1 : 1, t = rnd();
      p[o] = side * 0.8 * (1 - t);
      p[o + 1] = 0.5 - 0.45 * t;
      p[o + 2] = -0.066;
      p.set([0, 0, -1], o + 3);
      p[o + 6] = EDGE;
      p[o + 7] = 0;
    } else if (r < 0.88) {
      // Клапан: трикутник у своїх координатах, повертається навколо верхнього ребра.
      triPoint([[-0.8, 0, 0], [0.8, 0, 0], [0, 0.62, 0]], p, o, 0.22);
      p[o + 7] = 1;
    } else {
      // Лист усередині: визирає над конвертом, коли клапан відкритий.
      p[o] = (rnd() * 2 - 1) * 0.68;
      p[o + 1] = rnd() * 0.85;
      p[o + 2] = 0;
      p.set([0, 0, -1], o + 3);
      p[o + 6] = rnd() < 0.2 ? EDGE : SHEET;
      p[o + 7] = 2;
    }
  },
  pose(p, o, s, out) {
    const open = (0.55 + 0.35 * Math.sin(s.time * 0.9) + s.typing * 1.1) * (1 - s.leave);
    const theta = Math.min(2.6, Math.max(0, open));
    const part = p[o + 7];
    if (part === 0) {
      put(out, p[o], p[o + 1], p[o + 2], p[o + 3], p[o + 4], p[o + 5], p[o + 6]);
    } else if (part === 1) {
      const c = Math.cos(theta), sn = Math.sin(theta), qy = p[o + 1];
      put(out, p[o], -0.5 + qy * c, -0.066 - qy * sn, 0, -sn, -c, p[o + 6]);
    } else {
      const rise = Math.max(0, theta - 0.5) * 0.28;
      const y = -0.42 + p[o + 1] - rise - 0.4;
      // Видно лише ту частину листа, що вийшла над конвертом.
      put(out, p[o], y, p[o + 2], 0, 0, -1, p[o + 6], y < -0.5 ? 1 : 0);
    }
  },
};

/** Бульбашка повідомлення: м'яка хмаринка з хвостиком, у ній три кульки «друкує…». */
const BUBBLE_TAIL: Vec[][] = (() => {
  const a: Vec = [-0.6, 0.5, -0.14], b: Vec = [-0.22, 0.5, -0.14], c: Vec = [-0.78, 0.9, 0];
  const a2: Vec = [-0.6, 0.5, 0.14], b2: Vec = [-0.22, 0.5, 0.14];
  return [[a, b, c], [a2, b2, c], [a, a2, c], [b, b2, c]];
})();
const bubble: Figure = {
  flies: true,
  setup(p, o) {
    const r = rnd();
    if (r < 0.72) {
      slabPoint(1.8, 1.15, 0.38, 0.19, p, o);
      p[o + 7] = 0;
    } else if (r < 0.8) {
      triPoint(pickTri(BUBBLE_TAIL), p, o, 0.15);
      p[o + 7] = 0;
    } else {
      spherePoint(p, o);
      p[o + 6] = SOLID;
      p[o + 7] = 1 + Math.floor(rnd() * 3);
    }
  },
  pose(p, o, s, out) {
    // Стискається в кульку перед відльотом.
    const k = 1 - 0.75 * smooth(s.leave);
    const part = p[o + 7];
    if (part === 0) {
      put(out, p[o] * k, p[o + 1] * k, p[o + 2] * k, p[o + 3], p[o + 4], p[o + 5], p[o + 6]);
      return;
    }
    // Кульки підстрибують по черзі; що активніше людина пише, то швидше.
    const j = part - 1, speed = 3 + s.typing * 6;
    const hop = Math.max(0, Math.sin(s.time * speed - j * 0.9)) * 0.14;
    const r = 0.11;
    put(out, ((j - 1) * 0.42 + p[o] * r) * k, (-hop + p[o + 1] * r) * k, (-0.3 + p[o + 2] * r) * k, p[o], p[o + 1], p[o + 2], SOLID);
  },
};

/** Двоє, що з'єднуються: дві кулі, між ними нитка з пилу; заповнена форма робить її міцнішою. */
const pair: Figure = {
  flies: false,
  setup(p, o) {
    if (rnd() < 0.7) {
      spherePoint(p, o);
      p[o + 6] = SOLID;
      p[o + 7] = rnd() < 0.5 ? 0 : 1;
    } else {
      p[o] = rnd();
      p[o + 1] = rnd() * TAU;
      p[o + 6] = SHEET;
      p[o + 7] = 2;
    }
  },
  pose(p, o, s, out) {
    const merge = smooth(s.leave);
    const d = 0.78 * (1 - merge);
    const ya = Math.sin(s.time * 1.1) * 0.05, yb = Math.sin(s.time * 1.1 + 1.6) * 0.05;
    const r = 0.3 + merge * 0.08;
    const part = p[o + 7];
    if (part < 2) {
      const cx = part === 0 ? -d : d, cy = part === 0 ? ya : yb;
      put(out, cx + p[o] * r, cy + p[o + 1] * r, p[o + 2] * r, p[o], p[o + 1], p[o + 2], SOLID);
      return;
    }
    // Нитка між кулями: провисає, коли форма порожня, натягується й товщає, коли заповнюється.
    const u = p[o], phi = p[o + 1];
    const x = -d + r * 0.9 + (2 * d - r * 1.8) * u;
    const y = ya + (yb - ya) * u + Math.sin(Math.PI * u) * 0.18 * (1 - s.fill * 0.8);
    const tube = 0.012 + 0.05 * s.fill + 0.02 * s.typing;
    const ny = Math.cos(phi), nz = Math.sin(phi);
    put(out, x, y + ny * tube, nz * tube, 0, ny, nz, s.fill > 0.5 ? EDGE : SHEET, 1 - merge);
  },
};

/** Аркуш, що розгортається з трубки, поки блок прокручується; на ньому рядки «тексту». */
const SHEET_W = 1.4, SHEET_L = 1.9;
const scroll: Figure = {
  flies: true,
  setup(p, o) {
    const r = rnd();
    p[o] = (rnd() * 2 - 1) * (SHEET_W / 2);
    p[o + 1] = rnd() * SHEET_L;
    p[o + 6] = SHEET;
    if (r < 0.12) {
      // Краї аркуша.
      p[o + 6] = EDGE;
      if (rnd() < 0.6) p[o] = (rnd() < 0.5 ? -1 : 1) * (SHEET_W / 2);
      else p[o + 1] = rnd() < 0.5 ? 0 : SHEET_L;
    } else if (r < 0.3) {
      // Рядки тексту: кожен третій коротший, як кінець абзацу.
      const line = Math.floor(rnd() * 10);
      const end = line % 3 === 2 ? 0.1 : 0.55;
      p[o] = -0.55 + rnd() * (end + 0.55);
      p[o + 1] = 0.22 + line * 0.15;
      p[o + 6] = EDGE;
    }
  },
  pose(p, o, s, out) {
    const open = clamp(0.12 + s.scroll * 1.05) * (1 - smooth(s.leave));
    const flat = open * SHEET_L;
    const top = -0.9, along = p[o + 1];
    if (along <= flat) {
      put(out, p[o], top + along, 0, 0, 0, -1, p[o + 6]);
      return;
    }
    // Решта аркуша — у трубці, що котиться донизу: спіраль, яка щільнішає до середини.
    const phi = (along - flat) / 0.14;
    const R = Math.max(0.05, 0.17 - 0.012 * (phi / TAU));
    const sn = Math.sin(phi), c = Math.cos(phi);
    // Рядки тексту всередині трубки не видно.
    const hidden = p[o + 6] === EDGE && Math.abs(p[o]) < SHEET_W / 2 - 0.01 && along > 0.01 && along < SHEET_L - 0.01;
    put(out, p[o], top + flat + R * sn, -R + R * c, 0, sn, c, hidden ? SHEET : p[o + 6]);
  },
};

const FIGURES = { plane, paper, envelope, bubble, pair, scroll };
export type ContactFigureKind = keyof typeof FIGURES;

/** Світло зверху зліва, трохи від глядача. */
const LIGHT = unit([-0.5, -0.8, -0.6]);

/**
 * Декоративний шар блоку «Контакти» (`aria-hidden`, лише від `desk`): ліворуч об'ємна фігура з
 * пилу, що збирається, коли блок з'являється на екрані: пил злітається з усього блоку. Фігура
 * пливе, гойдається й повертається за курсором; курсор розносить пил, як вітер, і він
 * повертається. Тіні, згини й краї — густішим пилом (кольором `ink` на світлому тлі).
 *
 * Фігури (`figure`): `plane` — гвинтовий літак із пилу (модель — aircraftModel.ts, 42 500 пилинок на
 * відеокарті — aircraftGL.ts): пил злітається в літак, гвинт крутиться; літає об'ємною вісімкою:
 * ніс — куди летить, у поворотах крен, слід із хвоста й кінчиків крил лишається в повітрі й тане, тінь їде
 * підлогою; `paper` — паперовий літачок із пилу з тим самим польотом; `envelope` — конверт, клапан якого
 * дихає й відкривається ширше, поки людина друкує; `bubble` — бульбашка повідомлення з
 * кульками «друкує…», що біжать швидше під час введення; `pair` — дві кулі й нитка між ними, яка
 * натягується й товщає, коли форма заповнюється; `scroll` — аркуш, що розгортається з трубки,
 * поки блок прокручується. Коли заявку надіслано (`data-contact-state="sent"` у формі), фігура
 * готується (конверт закривається, бульбашка стискається, аркуш згортається) і відлітає праворуч
 * угору, а на її місці збирається нова; кулі `pair` натомість зливаються в одну.
 *
 * Пил малює відеокарта (dustGL.ts зі «Процесу»): м'які темні пилинки й глибина різкості — ближні й дальні
 * частини розмиті, довкола пливе трохи вільного розмитого пилу. Без WebGL — квадратики на 2D-полотні. Пил
 * тримає форму щільно, без коливань; зсуває його лише вітер курсора, і цей зсув плавно згасає.
 *
 * Полотно — на весь блок (батькові потрібні `relative` і `isolate`), фігура стоїть по центру
 * елемента з `data-matter-anchor`. Анімується, лише поки блок на екрані; з вимкненими анімаціями
 * фігура зібрана й нерухома. Стан пилинок — у typed-масивах: за кадр нічого не створюється.
 */
export function ContactFigure({ figure = "plane", className }: { figure?: ContactFigureKind; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const block = canvas?.parentElement;
    if (!canvas || !ctx || !block) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color = getComputedStyle(canvas).getPropertyValue("--color-ink").trim();
    const fig = FIGURES[figure] ?? plane;
    const dust = glRef.current ? createDustGL(glRef.current, color) : null;
    // 3D-модель із пилу — на тому самому полотні.
    const craft = dust && glRef.current && fig.mesh ? createAircraftGL(glRef.current, fig.mesh.model(), color) : null;
    const COUNT = craft ? COUNT_MODEL : dust ? COUNT_GL : COUNT_2D;
    const data = new Float32Array((COUNT + FIELD) * STRIDE);
    // Вільний пил для глибини: x, y, z і фаза дрейфу. Більшість — перед фігурою, решта — далеко позаду.
    const field = new Float32Array(FIELD * 4);
    for (let j = 0; j < FIELD; j++) {
      const near = rnd() < 0.65;
      field[j * 4] = (rnd() * 2 - 1) * (near ? 1.9 : 3);
      field[j * 4 + 1] = (rnd() * 2 - 1) * (near ? 1.3 : 2);
      field[j * 4 + 2] = near ? -0.5 - rnd() * 0.8 : 1 + rnd() * 2;
      field[j * 4 + 3] = rnd() * TAU;
    }

    const params = new Float32Array(COUNT * P);
    for (let i = 0; i < COUNT; i++) fig.setup(params, i * P, !!craft);
    const out = new Float32Array(8);
    const flat = new Float32Array(fig.faces?.length ?? 0);

    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    // Звідки пилинка прилітає, і її зсув від вітру курсора.
    const sx = new Float32Array(COUNT);
    const sy = new Float32Array(COUNT);
    const vx = new Float32Array(COUNT);
    const vy = new Float32Array(COUNT);
    // Кожна пилинка прилітає у свій момент — фігура збирається, а не з'являється.
    const delay = new Float32Array(COUNT).map(() => rnd() * 0.6);
    const grain = new Float32Array(COUNT).map(() => 0.8 + rnd() * 0.4);
    const size = new Float32Array(COUNT);
    const buckets = Array.from({ length: LEVELS }, () => new Uint16Array(COUNT));
    const counts = new Uint16Array(LEVELS);

    let width = 0, height = 0, cx = 0, cy = 0, scale = 0;
    let blockTop = block.getBoundingClientRect().top;
    const onScroll = () => {
      blockTop = block.getBoundingClientRect().top;
    };
    const scatter = () => {
      for (let i = 0; i < COUNT; i++) {
        sx[i] = rnd() * width;
        sy[i] = rnd() * height;
        vx[i] = vy[i] = 0;
      }
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dprGL = Math.min(window.devicePixelRatio || 1, MAX_DPR_GL);
      dust?.resize(width, height, dprGL);
      craft?.resize(width, height, dprGL);
      const box = block.getBoundingClientRect();
      const place = block.querySelector("[data-matter-anchor]")?.getBoundingClientRect();
      if (place && place.width > 0) {
        cx = place.left - box.left + place.width / 2;
        cy = place.top - box.top + place.height / 2;
        scale = Math.min(place.width, place.height) * SIZE;
      } else {
        cx = width / 2;
        cy = height / 2;
        scale = Math.min(width, height) * SIZE;
      }
    };

    const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, tiltX: 0, tiltY: 0 };
    // Вітер для пилу на відеокарті: плавно йде за курсором, силою й поривом стихає без коливань.
    const wind = { x: 0, y: 0, power: 0, gx: 0, gy: 0 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      pointer.vx += x - pointer.x;
      pointer.vy += y - pointer.y;
      pointer.x = x;
      pointer.y = y;
      // Фігура тягнеться за курсором; коли він на самій фігурі — поворот тримається, курсор лише розвіює пил.
      const fx = x - cx, fy = y - cy;
      if (fx * fx + fy * fy > scale * scale) {
        pointer.tiltX = Math.max(-1, Math.min(1, fx / (width * 0.5)));
        pointer.tiltY = Math.max(-1, Math.min(1, fy / (height * 0.5)));
      }
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e4;
      pointer.tiltX = pointer.tiltY = 0;
    };

    // Форма: друк і заповненість полів.
    const scene: Scene = { time: 0, typing: 0, fill: 0, scroll: reduce ? 1 : 0, leave: 0, fly: 0 };
    const onInput = () => {
      scene.typing = Math.min(1, scene.typing + 0.35);
    };
    const formFill = () => {
      const fields = [...block.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input:not([tabindex='-1']):not([type='hidden']), textarea")];
      if (!fields.length) return scene.fill;
      return fields.filter((f) => f.value.trim()).length / fields.length;
    };

    // Збирання: 0 — пил розкиданий, 1 — фігура зібрана. Після надсилання: секунди від надсилання.
    let gather = reduce ? 1 : 0, sentAt = -1, sentSeen = false;
    let last = performance.now(), frame = 0, visible = false, rotY = fig.fly ? 0 : -0.5, rotX = fig.fly ? 0.26 : -0.35;
    const formState = () => block.querySelector<HTMLElement>("[data-contact-state]")?.dataset.contactState;

    const step = (k: number) => {
      const s = scene;
      const sent = formState() === "sent";
      if (sent && !sentSeen && !reduce) sentAt = s.time;
      sentSeen = sent;
      let fly = 0;
      if (sentAt >= 0) {
        const t = s.time - sentAt;
        s.leave = clamp(t / 0.9);
        fly = fig.flies ? clamp((t - 0.9) / 1.2) : 0;
        if (t > (fig.flies ? 2.1 : 3.2)) {
          // Фігура пішла — пил розлітається й збирається в нову.
          sentAt = -1;
          s.leave = fly = 0;
          gather = 0;
          scatter();
        }
      }
      // Збирається спокійно, ≈4 с.
      if (!reduce) gather = Math.min(1, gather + k / 240);
      s.typing = Math.max(0, s.typing - k / 90);
      s.fill += (formFill() - s.fill) * 0.05 * k;
      // Верх блоку — зі слухача прокрутки, а не замір у кадрі (замір посеред кадру гальмує сторінку).
      if (!reduce) s.scroll = clamp((window.innerHeight - blockTop) / (window.innerHeight * 0.9));

      s.fly = fly;
      fig.fly?.(s);
      // Фігура, що літає сама: камера дивиться трохи згори й повертається за курсором. Решта — похитуються
      // на місці й повертаються за курсором, щоб було видно об'єм.
      if (fig.fly) {
        rotY += (pointer.tiltX * 0.22 - rotY) * 0.03 * k;
        rotX += (0.26 + pointer.tiltY * 0.1 - rotX) * 0.03 * k;
      } else {
        rotY += (-0.5 + Math.sin(s.time * 0.4) * 0.42 + pointer.tiltX * 0.5 - rotY) * 0.04 * k;
        rotX += (-0.42 + Math.sin(s.time * 0.9 + 0.8) * 0.08 + pointer.tiltY * 0.3 - rotX) * 0.04 * k;
      }
      const rotZ = fig.fly ? 0 : Math.sin(s.time * 0.9) * 0.05 - fly * 0.5;
      const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);
      const cZ = Math.cos(rotZ), sZ = Math.sin(rotZ);
      // Фігура пливе вгору-вниз; у польоті — розганяється праворуч угору.
      const go = fig.fly ? 0 : fly * fly;
      const ox = cx + go * width * 0.9;
      const oy = cy + (fig.fly ? -0.12 * scale : Math.sin(s.time * 0.8) * scale * 0.06) - go * height * 0.7;

      // Непрозорі грані на полотні: x, y і 1/глибина кожної вершини.
      const faces = fig.faces, faceCount = faces ? faces.length / 9 : 0;
      if (faces) {
        for (let v = 0; v < faceCount * 3; v++) {
          const x = faces[v * 3], y = faces[v * 3 + 1], z = faces[v * 3 + 2];
          const x1 = x * cY + z * sY, zy = -x * sY + z * cY;
          const y1 = y * cX - zy * sX, inv = 1 / Math.max(CAMERA * 0.35, CAMERA + y * sX + zy * cX);
          flat[v * 3] = ox + x1 * scale * CAMERA * inv;
          flat[v * 3 + 1] = oy + y1 * scale * CAMERA * inv;
          flat[v * 3 + 2] = inv;
        }
      }

      counts.fill(0);
      let drawn = 0;
      const settle = Math.pow(0.9, k);
      const mesh = craft ? fig.mesh : undefined;
      const inside = pointer.x > -1e3;
      if (inside && wind.power < 0.5) {
        wind.x = pointer.x;
        wind.y = pointer.y;
      } else if (inside) {
        wind.x += (pointer.x - wind.x) * Math.min(1, 0.35 * k);
        wind.y += (pointer.y - wind.y) * Math.min(1, 0.35 * k);
      }
      wind.power += ((inside ? 34 : 0) - wind.power) * Math.min(1, 0.08 * k);
      // Курсор щойно зайшов: перший стрибок координат — не порив.
      wind.gx = (wind.gx + Math.max(-60, Math.min(60, pointer.vx)) * 0.35) * settle;
      wind.gy = (wind.gy + Math.max(-60, Math.min(60, pointer.vy)) * 0.35) * settle;
      const wind2 = WIND_RADIUS * WIND_RADIUS;
      for (let i = 0; i < active; i++) {
        fig.pose(params, i * P, s, out);
        const x = out[0], y = out[1], z = out[2], kind = out[6];
        // Нахил (крен), поворот навколо Y, потім X; перспектива.
        const xr = x * cZ - y * sZ, yr = x * sZ + y * cZ;
        const x1 = xr * cY + z * sY, zy = -xr * sY + z * cY;
        const y1 = yr * cX - zy * sX, z1 = yr * sX + zy * cX;
        const persp = CAMERA / Math.max(CAMERA * 0.35, CAMERA + z1);
        const X = ox + x1 * scale * persp, Y = oy + y1 * scale * persp;

        // Пилинка летить до свого місця: спершу ті, чия черга настала.
        const m = soft(clamp((gather - delay[i] * 0.6) / 0.4));
        // Зібрана фігура тверда (без пружин і «желе»): позиція — точка фігури плюс зсув від вітру курсора,
        // що плавно згасає. Летить пилинка легкою дугою.
        const arc = Math.sin(m * Math.PI) * (grain[i] - 1) * 90;
        const bx = sx[i] + (X - sx[i]) * m + arc, by = sy[i] + (Y - sy[i]) * m - Math.abs(arc) * 0.5;
        const mx = bx + vx[i] - pointer.x, my = by + vy[i] - pointer.y, m2 = mx * mx + my * my;
        if (!reduce && m2 < wind2) {
          const md = Math.sqrt(m2) || 1, q = (1 - md / WIND_RADIUS) ** 2;
          vx[i] += (pointer.vx * 0.35 + (mx / md) * 4) * q * k;
          vy[i] += (pointer.vy * 0.35 + (my / md) * 4) * q * k;
        }
        vx[i] *= settle;
        vy[i] *= settle;
        px[i] = bx + vx[i];
        py[i] = by + vy[i];

        let alpha = out[7];
        // Пил за ближчою гранню не просвічує — літачок виглядає паперовим, а не прозорим.
        if (faceCount && alpha > 0) {
          const own = kind === LOOSE ? -1 : params[i * P + 7];
          let hidden = 0;
          for (let q = 0; q < faceCount; q++) {
            if (q === own) continue;
            const v = q * 9;
            const ax = flat[v], ay = flat[v + 1], e1x = flat[v + 3] - ax, e1y = flat[v + 4] - ay, e2x = flat[v + 6] - ax, e2y = flat[v + 7] - ay;
            const det = e1x * e2y - e2x * e1y;
            if (Math.abs(det) < 1) continue;
            const qx = X - ax, qy = Y - ay;
            const u = (qx * e2y - e2x * qy) / det, w = (e1x * qy - qx * e1y) / det;
            if (u < 0 || w < 0 || u + w > 1) continue;
            const inv = flat[v + 2] * (1 - u - w) + flat[v + 5] * u + flat[v + 8] * w;
            hidden = Math.max(hidden, clamp((CAMERA + z1 - 1 / inv - 0.012) / 0.03));
          }
          alpha *= 1 - 0.94 * hidden * m;
        }
        if (kind === LOOSE) {
          alpha *= 1 - fly;
          // Слід не заходить на текст і форму праворуч: тане біля краю місця фігури.
          if (fig.fly) alpha *= 1 - m * (1 - clamp((cx * 2 - X) / 70));
          size[i] = 1.1;
        } else if (alpha > 0) {
          // Нормаль тим самим поворотом.
          const nx = out[3], ny = out[4], nz = out[5];
          const nxr = nx * cZ - ny * sZ, nyr = nx * sZ + ny * cZ;
          let n1 = nxr * cY + nz * sY;
          const nzy = -nxr * sY + nz * cY;
          let n2 = nyr * cX - nzy * sX, n3 = nyr * sX + nzy * cX;
          // Тіло: задній бік ледь видно. Аркуш: дивимось на бік, повернутий до глядача.
          let back = 1;
          if (n3 > 0) {
            if (kind === SOLID) back = 0.18;
            n1 = -n1;
            n2 = -n2;
            n3 = -n3;
          }
          // Темний пил на світлому тлі: де світла менше — пил густіший, як штрихування олівцем.
          const lit = Math.max(0, n1 * LIGHT[0] + n2 * LIGHT[1] + n3 * LIGHT[2]);
          const rim = Math.pow(1 - Math.abs(n3), 2);
          const edge = kind === EDGE ? 0.45 : 0;
          alpha *= (0.18 + 0.95 * Math.pow(1 - lit, 1.3) + 0.3 * rim + edge) * back * (0.6 + 0.4 * m);
          size[i] = (0.9 + persp * 0.6) * (kind === EDGE ? 1.15 : 1);
        }
        alpha = Math.min(1, alpha * grain[i]);
        if (dust) {
          if (alpha <= 0 || px[i] < -20 || py[i] < -20 || px[i] > width + 20 || py[i] > height + 20) continue;
          // Глибина різкості: що далі від площини фокуса, то більша й м'якша пилинка. Тінь на підлозі — розмита.
          const shadow = !!fig.fly && kind === LOOSE && params[i * P + 7] === 3;
          const blur = shadow ? 1 : clamp((Math.abs(z1 - FOCUS) - 0.3) * 0.5);
          const o = drawn++ * STRIDE;
          data[o] = px[i];
          data[o + 1] = py[i];
          data[o + 2] = (1.5 + persp * 0.8) * (0.7 + grain[i] * 0.35) * (kind === EDGE ? 1.12 : shadow ? 1.9 : 1);
          // Поки пил розкиданий по блоку, він блідий, щоб не заважати читати форму.
          data[o + 3] = Math.min(1, alpha * (shadow ? (mesh ? 0.2 : 0.34) : 1.25) * (0.3 + 0.7 * m));
          data[o + 4] = blur;
          data[o + 5] = (CAMERA + z1) / (CAMERA * 1.5) - 1;
          continue;
        }
        const level = Math.min(LEVELS - 1, Math.floor(alpha * LEVELS));
        if (level > 0 && px[i] > -2 && py[i] > -2 && px[i] < width + 2 && py[i] < height + 2) {
          buckets[level][counts[level]++] = i;
        }
      }

      if (dust) {
        // Вільний пил: проявляється разом зі збиранням фігури й повільно дрейфує.
        for (let j = 0; j < FIELD; j++) {
          const q = j * 4;
          const x = field[q] + Math.sin(s.time * 0.13 + field[q + 3]) * 0.14;
          const y = field[q + 1] + Math.cos(s.time * 0.1 + field[q + 3] * 1.7) * 0.1;
          const z = field[q + 2];
          const x1 = x * cY + z * sY, zy = -x * sY + z * cY;
          const y1 = y * cX - zy * sX, z1 = y * sX + zy * cX;
          const zz = CAMERA + z1;
          if (zz < CAMERA * 0.3) continue;
          const persp = CAMERA / zz;
          const near = z1 < 0;
          // Не заходить на форму: місце фігури симетричне навколо cx.
          if (cx + x1 * scale * persp > cx * 2) continue;
          const o = drawn++ * STRIDE;
          data[o] = cx + x1 * scale * persp;
          data[o + 1] = cy + y1 * scale * persp;
          data[o + 2] = near ? 1.7 * persp : 1.2 * persp + 0.6;
          data[o + 3] = (near ? 0.34 : 0.16) * gather;
          data[o + 4] = near ? 0.9 : 0.6;
          data[o + 5] = zz / (CAMERA * 1.5) - 1;
        }
        if (craft && mesh) {
          const frame: AircraftFrame = {
            pos: mesh.pos,
            forward: mesh.forward,
            down: mesh.down,
            right: mesh.right,
            size: mesh.size,
            camera: [cY, sY, cX, sX],
            distance: CAMERA,
            focus: FOCUS,
            origin: [ox, oy],
            scale,
            spin: reduce ? 0.4 : s.time * TAU * 1.3,
            gather,
            wind: [wind.x, wind.y, wind.power],
            gust: [wind.gx, wind.gy],
          };
          // Зібраний літак закриває собою слід і тінь позаду; поки пил летить — закривати нічим.
          dust.draw(data, drawn, () => {
            if (gather > 0.8) craft.mask(frame);
          });
          craft.draw(frame);
        } else {
          dust.draw(data, drawn);
        }
        return;
      }

      ctx.clearRect(0, 0, width, height);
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
      ctx.globalAlpha = 1;
    };

    /**
     * Скільки пилинок рахуємо: на слабкому комп'ютері, коли кадр рахується довше 6 мс, пилу менше
     * (не менше 40%), щойно легше — повертається. Порядок пилинок випадковий, тож фігура лишається цілою.
     */
    let active = COUNT, cost = 0;

    const tick = (now: number) => {
      const started = performance.now();
      const k = Math.min(now - last, 50) / (1000 / 60); // 1 = один кадр при 60 к/с
      last = now;
      scene.time += k / 60;
      step(k);
      // Вітер швидко стихає, коли миша зупиняється.
      pointer.vx *= 0.5;
      pointer.vy *= 0.5;
      cost = cost * 0.9 + (performance.now() - started) * 0.1;
      if (cost > 6 && active > COUNT * 0.4) active = Math.max(Math.round(COUNT * 0.4), Math.round(active * 0.92));
      else if (cost < 3 && active < COUNT) active = Math.min(COUNT, Math.round(active * 1.03) + 1);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    resize();
    scatter();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) step(1);
    });
    ro.observe(canvas);
    if (reduce) {
      step(1);
      return () => {
        ro.disconnect();
        craft?.dispose();
        dust?.dispose();
      };
    }

    // Анімуємо, лише поки блок на екрані (і поки полотно не сховане на вузькому екрані).
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && canvas.clientWidth > 0;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }, { threshold: 0.2 });
    io.observe(canvas);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    block.addEventListener("pointermove", onMove);
    block.addEventListener("pointerleave", onLeave);
    block.addEventListener("input", onInput);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      block.removeEventListener("pointermove", onMove);
      block.removeEventListener("pointerleave", onLeave);
      block.removeEventListener("input", onInput);
      craft?.dispose();
      dust?.dispose();
    };
  }, [figure]);

  const layer = ["pointer-events-none absolute inset-0 -z-10 size-full", className].filter(Boolean).join(" ");
  return (
    <>
      {/* Пил на відеокарті; друге полотно — запасне, без WebGL. */}
      <canvas ref={glRef} aria-hidden="true" className={layer} />
      <canvas ref={canvasRef} aria-hidden="true" className={layer} />
    </>
  );
}
