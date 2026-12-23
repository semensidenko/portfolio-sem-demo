import { VERTEX_STRIDE } from "../../Contact/aircraftModel";
import type { AircraftModel, Vec3 } from "../../Contact/aircraftModel";

/**
 * Об'ємні цифри «404» формулами: м'які круглі трубки вздовж штрихів. Будова — та сама, що в моделі літака
 * (aircraftModel.ts), тож пил на них кладе той самий aircraftGL.ts.
 * Осі: x — праворуч, y — униз, z — від глядача. Середина нуля — у (0, 0, 0): крізь нього пролітає літак.
 */

const TAU = Math.PI * 2;
/** Товщина трубки (радіус). */
const TUBE = 0.13;
/** Відстань між серединами цифр. */
const STEP = 1.24;
/** Відрізків довкола трубки. */
const SIDES = 20;

/** Половини ширини й висоти всього напису: за ними сцена рахує масштаб. */
export const DIGITS_HALF_WIDTH = STEP + 0.44 + TUBE;

type Point = [number, number];
interface Stroke {
  points: Point[];
  closed: boolean;
}

const line = (a: Point, b: Point, n: number): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);

/** Два відрізки з плавним вигином замість гострого кута. */
const bend = (a: Point, corner: Point, b: Point): Point[] => {
  const cut = 0.2;
  const toward = (p: Point): Point => {
    const m = Math.hypot(p[0] - corner[0], p[1] - corner[1]);
    return [corner[0] + ((p[0] - corner[0]) / m) * cut, corner[1] + ((p[1] - corner[1]) / m) * cut];
  };
  const from = toward(a), to = toward(b);
  const arc = Array.from({ length: 13 }, (_, i): Point => {
    const t = (i + 1) / 14, k = 1 - t;
    return [k * k * from[0] + 2 * k * t * corner[0] + t * t * to[0], k * k * from[1] + 2 * k * t * corner[1] + t * t * to[1]];
  });
  return [...line(a, from, 14), ...arc, ...line(to, b, 14)];
};

const four = (cx: number): Stroke[] => [
  { points: bend([cx + 0.16, -0.62], [cx - 0.46, 0.2], [cx + 0.44, 0.2]), closed: false },
  { points: line([cx + 0.16, -0.62], [cx + 0.16, 0.62], 20), closed: false },
];
const zero: Stroke = {
  points: Array.from({ length: 72 }, (_, i) => [Math.cos((i / 72) * TAU) * 0.52, Math.sin((i / 72) * TAU) * 0.62]),
  closed: true,
};

export function buildDigits(): AircraftModel {
  const vertices: number[] = [];
  const indices: number[] = [];
  /** Шматки поверхні для пилу: відрізки трубок і круглі кінці, з накопиченою площею. */
  const pieces: { sum: number; put: (out: Float32Array, o: number, a: number, b: number) => void }[] = [];
  let total = 0;
  let step = 0;
  /** Кінці штрихів: місце й напрям назовні. У спільному куті двох штрихів — один кінець на обидва. */
  const ends = new Map<string, { at: Point; out: Point }>();
  const piece = (area: number, put: (out: Float32Array, o: number, a: number, b: number) => void) => pieces.push({ sum: (total += area), put });

  const write = (out: { [i: number]: number }, o: number, p: Vec3, n: Vec3) => {
    for (let k = 0; k < 3; k++) {
      out[o + k] = p[k];
      out[o + 3 + k] = n[k];
    }
    out[o + 6] = 0;
    out[o + 7] = 0;
  };

  for (const { points, closed } of [...four(-STEP), zero, ...four(STEP)]) {
    const n = points.length;
    const base = vertices.length / VERTEX_STRIDE;
    const at = (i: number) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    /** Нормаль штриха в площині цифри. */
    const side = (i: number): Point => {
      const a = at(i - 1), b = at(i + 1), m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / m, (b[0] - a[0]) / m];
    };
    const rings = closed ? n + 1 : n;
    for (let i = 0; i < rings; i++) {
      const [x, y] = at(i), [sx, sy] = side(i);
      for (let j = 0; j <= SIDES; j++) {
        const c = Math.cos((j / SIDES) * TAU), s = Math.sin((j / SIDES) * TAU);
        write(vertices, vertices.length, [x + sx * c * TUBE, y + sy * c * TUBE, s * TUBE], [sx * c, sy * c, s]);
      }
    }
    for (let i = 0; i < rings - 1; i++) {
      const [a, b] = [at(i), at(i + 1)], [sa, sb] = [side(i), side(i + 1)];
      for (let j = 0; j < SIDES; j++) {
        const k = base + i * (SIDES + 1) + j, q = k + SIDES + 1;
        indices.push(k, q, k + 1, k + 1, q, q + 1);
      }
      piece(Math.hypot(b[0] - a[0], b[1] - a[1]) * TAU * TUBE, (out, o, t, turn) => {
        const r = turn * TAU, c = Math.cos(r), s = Math.sin(r);
        const sx = sa[0] + (sb[0] - sa[0]) * t, sy = sa[1] + (sb[1] - sa[1]) * t;
        write(out, o, [a[0] + (b[0] - a[0]) * t + sx * c * TUBE, a[1] + (b[1] - a[1]) * t + sy * c * TUBE, s * TUBE], [sx * c, sy * c, s]);
      });
    }
    if (!closed) {
      for (const [tip, before] of [[points[0], points[1]], [points[n - 1], points[n - 2]]]) {
        const key = `${tip[0].toFixed(3)} ${tip[1].toFixed(3)}`, m = Math.hypot(tip[0] - before[0], tip[1] - before[1]);
        const end = ends.get(key) ?? { at: tip, out: [0, 0] as Point };
        end.out = [end.out[0] + (tip[0] - before[0]) / m, end.out[1] + (tip[1] - before[1]) / m];
        ends.set(key, end);
      }
    }
  }

  // Круглі кінці — кулі того самого радіуса; пил лише на зовнішній половині, щоб не темніло поверх трубки.
  for (const { at: [x, y], out: away } of ends.values()) {
    const start = vertices.length / VERTEX_STRIDE, rows = 10;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= SIDES; j++) {
        const b = (i / rows) * Math.PI, a = (j / SIDES) * TAU;
        const m: Vec3 = [Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)];
        write(vertices, vertices.length, [x + m[0] * TUBE, y + m[1] * TUBE, m[2] * TUBE], m);
      }
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < SIDES; j++) {
        const k = start + i * (SIDES + 1) + j, q = k + SIDES + 1;
        indices.push(k, q, k + 1, k + 1, q, q + 1);
      }
    }
    const m0 = Math.hypot(...away) || 1, dx = away[0] / m0, dy = away[1] / m0;
    piece(TAU * TUBE * TUBE, (out, o, up, turn) => {
      // up — уздовж напряму назовні, turn — довкола нього: півкуля рівномірно.
      const r = Math.sqrt(1 - up * up), s = Math.cos(turn * TAU) * r, z = Math.sin(turn * TAU) * r;
      const m: Vec3 = [dx * up - dy * s, dy * up + dx * s, z];
      write(out, o, [x + m[0] * TUBE, y + m[1] * TUBE, z * TUBE], m);
    });
  }

  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
    // Пил лягає рівно, без комків і дірок (послідовність R2 замість випадкових чисел): так форма чітка.
    sample(out, o) {
      step++;
      const spread = (k: number) => (step * k + Math.random() * 0.0004) % 1;
      const want = spread(0.7548776662466927) * total;
      let lo = 0, hi = pieces.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (pieces[mid].sum < want) lo = mid + 1;
        else hi = mid;
      }
      const from = lo ? pieces[lo - 1].sum : 0;
      pieces[lo].put(out, o, (want - from) / (pieces[lo].sum - from), spread(0.5698402909980532));
    },
  };
}
