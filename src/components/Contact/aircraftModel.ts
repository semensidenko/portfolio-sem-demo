/**
 * Модель гвинтового літака для блоку «Контакти», побудована формулами (без файлів моделей): корпус,
 * еліптичні крила «чайкою», ліхтар кабіни, гвинт із трьох лопатей, шасі в обтічниках, розтяжки, хвіст.
 * Осі: x — уперед (ніс), y — униз, z — убік. Довжина близько 2, розмах близько 2,2.
 *
 * На сайті літак складений із пилу: `sample` дає точки поверхні, а самі трикутники невидимі й лише
 * закривають пил позаду (aircraftGL.ts).
 */

export type Vec3 = [number, number, number];

/** Чисел на вершину: позиція (3), нормаль (3), темність (1), гвинт (1). */
export const VERTEX_STRIDE = 8;

/** Частина літака, з якої беремо пил: обшивка, дрібні темні деталі (шви, розтяжки, колеса), гвинт. */
export type AircraftPart = "body" | "detail" | "prop";

export interface AircraftModel {
  vertices: Float32Array;
  indices: Uint16Array;
  /**
   * Точка поверхні: VERTEX_STRIDE чисел, як у вершини, у `out` з місця `o`. Випадкова, а з номером `step` —
   * чергова ділянка за рівним розкладом (золотий перетин): пил лягає без комків і дірок.
   */
  sample(out: Float32Array, o: number, part: AircraftPart, step?: number): void;
}

/** Хвіст і кінчики крил: звідси сходить слід. */
export const AIRCRAFT_TAIL: Vec3 = [-1, -0.03, 0];
export const AIRCRAFT_TIPS: [Vec3, Vec3] = [
  [0.14, 0, -1.1],
  [0.14, 0, 1.1],
];

const TAU = Math.PI * 2;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Плавна крива через точки (Catmull–Rom); u — від 0 до 1 уздовж усіх точок. */
const curve = (points: number[], u: number) => {
  const n = points.length - 1, at = clamp(u) * n, i = Math.min(n - 1, Math.floor(at)), t = at - i;
  const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], d = points[Math.min(n, i + 2)];
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
};

interface Surface {
  /** Наскільки пил поверхні темніший: 0 — обшивка, 1 — колеса, розтяжки, шви. */
  dark?: number;
  /** Обертається разом із гвинтом. */
  prop?: boolean;
}

/** Висота крила («чайка»): від кореня трохи вниз, далі плавно вгору до кінчика. */
const wingY = (v: number) => 0.1 + 0.065 * Math.sin(Math.PI * Math.min(1, v / 0.6)) - 0.1 * smooth(clamp((v - 0.3) / 0.7));
const wingChord = (v: number) => 0.45 * Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.5)));

/** Точка профілю крила: v — уздовж розмаху, a — кут довкола профілю. Повертає хорду (x), товщину й хорду. */
const airfoil = (chord: number, thick: number, quarter: number, a: number): [number, number] => {
  const at = 0.5 - 0.5 * Math.cos(a);
  return [quarter + chord * (0.34 - at), -0.5 * thick * chord * Math.sin(a) * (1.3 - 0.95 * at)];
};

const wingPoint = (side: number, v: number, a: number): Vec3 => {
  const [x, t] = airfoil(wingChord(v), 0.19 - 0.07 * v, 0.17, a);
  return [x, wingY(v) + t, side * (0.1 + v)];
};
const tailPoint = (side: number, v: number, a: number): Vec3 => {
  const [x, t] = airfoil(0.23 * Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.4))), 0.12, -0.83, a);
  return [x, -0.04 + t, side * (0.015 + 0.4 * v)];
};
const finPoint = (v: number, a: number): Vec3 => {
  const [x, t] = airfoil(0.26 * Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2))), 0.11, -0.86, a);
  return [x - 0.05 * v, -0.03 - 0.32 * v, t];
};

const BODY_X = [0.8, 0.775, 0.69, 0.5, 0.28, 0.05, -0.25, -0.55, -0.82, -1];
const BODY_R = [0.066, 0.118, 0.156, 0.178, 0.182, 0.17, 0.134, 0.09, 0.052, 0.016];
const BODY_Y = [0, 0, 0, 0, 0, -0.002, -0.01, -0.02, -0.03, -0.035];
const bodyPoint = (u: number, a: number, grow = 0): Vec3 => {
  const r = Math.max(0.004, curve(BODY_R, u)) + grow;
  return [curve(BODY_X, u), curve(BODY_Y, u) + Math.sin(a) * r * 1.1, Math.cos(a) * r];
};

export function buildAircraft(): AircraftModel {
  const vertices: number[] = [];
  const indices: number[] = [];
  /** Трикутники кожної частини — з них беремо точки для пилу. */
  const dusty: Record<AircraftPart, number[]> = { body: [], detail: [], prop: [] };

  /** Поверхня f(u, v) сіткою nu × nv. */
  const surface = (nu: number, nv: number, f: (u: number, v: number) => Vec3, { dark = 0, prop = false }: Surface = {}) => {
    const base = vertices.length / VERTEX_STRIDE;
    const e = 1e-3;
    for (let i = 0; i <= nu; i++) {
      for (let j = 0; j <= nv; j++) {
        const u = i / nu, v = j / nv;
        const p = f(u, v);
        // Нормаль — з двох дотичних; на полюсах відступаємо всередину, щоб дотична не зникала.
        const uu = Math.min(1 - 4 * e, Math.max(4 * e, u));
        const a = f(uu + e, v), b = f(uu - e, v), c = f(uu, v + e), d = f(uu, v - e);
        const s: Vec3 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], t: Vec3 = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
        const n: Vec3 = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
        const m = Math.hypot(...n) || 1;
        vertices.push(p[0], p[1], p[2], n[0] / m, n[1] / m, n[2] / m, dark, prop ? 1 : 0);
      }
    }
    // Нормалі — назовні: порівнюємо з напрямом від середини кожного поперечного кільця.
    let outward = 0;
    for (let i = 0; i <= nu; i++) {
      const ring = Array.from({ length: nv }, (_, j) => (base + i * (nv + 1) + j) * VERTEX_STRIDE);
      const middle = [0, 1, 2].map((k) => ring.reduce((sum, o) => sum + vertices[o + k], 0) / nv);
      for (const o of ring) for (let k = 0; k < 3; k++) outward += (vertices[o + k] - middle[k]) * vertices[o + 3 + k];
    }
    if (outward < 0) {
      for (let o = base * VERTEX_STRIDE; o < vertices.length; o += VERTEX_STRIDE) for (let k = 3; k < 6; k++) vertices[o + k] *= -1;
    }
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const k = base + i * (nv + 1) + j, q = k + nv + 1;
        dusty[prop ? "prop" : dark > 0.5 ? "detail" : "body"].push(indices.length, indices.length + 3);
        indices.push(k, q, k + 1, k + 1, q, q + 1);
      }
    }
  };

  /** Трубка вздовж ламаної: стійки, розтяжки, шви обшивки. */
  const tube = (points: Vec3[], radius: number, dark = 1, sides = 6) => {
    const n = points.length - 1;
    surface(
      n,
      sides,
      (u, v) => {
        const at = clamp(u) * n, i = Math.min(n - 1, Math.floor(at)), f = at - i, p = points[i], q = points[i + 1];
        const dir: Vec3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
        const m = Math.hypot(...dir) || 1;
        const up: Vec3 = Math.abs(dir[1]) / m < 0.8 ? [0, 1, 0] : [1, 0, 0];
        let s: Vec3 = [dir[1] * up[2] - dir[2] * up[1], dir[2] * up[0] - dir[0] * up[2], dir[0] * up[1] - dir[1] * up[0]];
        const sm = Math.hypot(...s) || 1;
        s = [s[0] / sm, s[1] / sm, s[2] / sm];
        const t: Vec3 = [(s[1] * dir[2] - s[2] * dir[1]) / m, (s[2] * dir[0] - s[0] * dir[2]) / m, (s[0] * dir[1] - s[1] * dir[0]) / m];
        const c = Math.cos(v * TAU) * radius, d = Math.sin(v * TAU) * radius;
        return [p[0] + dir[0] * f + s[0] * c + t[0] * d, p[1] + dir[1] * f + s[1] * c + t[1] * d, p[2] + dir[2] * f + s[2] * c + t[2] * d];
      },
      { dark },
    );
  };
  const line = (n: number, f: (u: number) => Vec3) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  /** Кільце-колесо: вісь убік. */
  const wheel = (cx: number, cy: number, cz: number, R: number, r: number) =>
    surface(22, 10, (u, v) => {
      const a = u * TAU, b = v * TAU, q = R + r * Math.cos(b);
      return [cx + Math.cos(a) * q, cy + Math.sin(a) * q, cz + r * Math.sin(b)];
    }, { dark: 0.92 });

  // Корпус, капот і кок.
  surface(60, 40, (u, v) => bodyPoint(u, v * TAU));
  surface(10, 24, (u, v) => {
    const r = 0.078 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 1.7)));
    return [0.795 + 0.2 * u, Math.sin(v * TAU) * r, Math.cos(v * TAU) * r];
  });
  for (const u of [0.3, 0.335]) tube(line(40, (t) => bodyPoint(u, t * TAU, 0.002)), 0.0035);
  // Ліхтар кабіни: темніше скло з рамами.
  const canopy = (u: number, a: number, grow = 0): Vec3 => {
    const b = Math.PI * u, s = Math.sin(b);
    return [0.01 + Math.cos(b) * (0.26 + grow), -0.145 - Math.sin(a) * s * (0.125 + grow), Math.cos(a) * s * (0.1 + grow)];
  };
  surface(18, 20, (u, v) => canopy(u, v * TAU), { dark: 0.3 });
  for (const u of [0.28, 0.46, 0.64]) tube(line(16, (t) => canopy(u, t * Math.PI, 0.003)), 0.005);
  tube(line(20, (t) => canopy(0.1 + t * 0.85, Math.PI / 2, 0.003)), 0.004);

  // Гвинт: три скручені лопаті.
  for (let blade = 0; blade < 3; blade++) {
    const turn = (blade * TAU) / 3, ct = Math.cos(turn), st = Math.sin(turn);
    surface(22, 10, (u, v) => {
      const r = 0.05 + 0.43 * u, twist = 1.15 - 0.85 * u, a = v * TAU;
      const w = 0.012 + 0.04 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u), 0.75)), 0.7), h = 0.007 * (1.1 - u);
      const x = 0.865 + w * Math.cos(a) * Math.sin(twist) + h * Math.sin(a) * Math.cos(twist);
      const z = w * Math.cos(a) * Math.cos(twist) - h * Math.sin(a) * Math.sin(twist);
      return [x, r * ct - z * st, r * st + z * ct];
    }, { prop: true, dark: 0.12 });
  }

  for (const side of [-1, 1]) {
    // Крило: дрібніші відрізки до кінчика.
    surface(36, 36, (u, v) => wingPoint(side, 1 - Math.pow(1 - clamp(u), 1.5), v * TAU));
    surface(16, 20, (u, v) => tailPoint(side, 1 - Math.pow(1 - clamp(u), 1.5), v * TAU));
    // Шви елеронів і рулів висоти — зверху (кут до π) і знизу.
    for (const a of [0.66 * Math.PI, 1.34 * Math.PI]) {
      const end = a < Math.PI ? 0.97 * Math.PI : 1.03 * Math.PI;
      tube(line(20, (t) => wingPoint(side, 0.5 + 0.42 * t, a)), 0.0042);
      for (const v of [0.5, 0.92]) tube(line(6, (t) => wingPoint(side, v, a + (end - a) * t)), 0.0042);
      tube(line(14, (t) => tailPoint(side, 0.06 + 0.86 * t, a)), 0.0035);
    }
    // Шасі: обтічник-крапля, колесо, дві стійки.
    const gx = 0.17, gy = 0.35, gz = side * 0.37;
    surface(22, 18, (u, v) => {
      const s = clamp(u), r = 0.064 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.62)), 0.75);
      return [gx + 0.19 - 0.46 * s, gy + Math.sin(v * TAU) * r * 1.3, gz + Math.cos(v * TAU) * r];
    });
    wheel(gx + 0.02, gy + 0.045, gz, 0.052, 0.024);
    const root = (x: number, v: number): Vec3 => [x, wingY(v) + 0.02, side * (0.1 + v)];
    tube([root(0.24, 0.2), [gx + 0.05, gy - 0.05, gz]], 0.013, 0, 8);
    tube([root(0.04, 0.22), [gx - 0.06, gy - 0.04, gz]], 0.011, 0, 8);
    // Розтяжки від шасі до крила й корпусу, вузли кріплення.
    const hub: Vec3 = [gx + 0.02, gy - 0.07, gz];
    for (const end of [root(0.26, 0.62), root(0.08, 0.66), [0.3, 0.16, side * 0.09] as Vec3, [0.02, 0.17, side * 0.09] as Vec3]) {
      tube([hub, end], 0.005);
      surface(6, 8, (u, v) => {
        const b = Math.PI * u, s = Math.sin(b) * 0.013;
        return [end[0] + Math.cos(b) * 0.013, end[1] + Math.sin(v * TAU) * s, end[2] + Math.cos(v * TAU) * s];
      }, { dark: 1 });
    }
    // Вихлопні патрубки на капоті.
    for (let i = 0; i < 4; i++) {
      const x = 0.6 - i * 0.055;
      tube([[x, -0.04, side * 0.165], [x - 0.03, -0.035, side * 0.197]], 0.011, 0.85, 8);
    }
  }
  // Кіль зі швом руля, хвостове колесо.
  surface(16, 20, (u, v) => finPoint(1 - Math.pow(1 - clamp(u), 1.5), v * TAU));
  for (const a of [0.62 * Math.PI, 1.38 * Math.PI]) tube(line(14, (t) => finPoint(0.04 + 0.86 * t, a)), 0.0035);
  tube([[-0.8, 0.01, 0], [-0.86, 0.075, 0]], 0.007);
  wheel(-0.87, 0.085, 0, 0.018, 0.011);

  const V = new Float32Array(vertices), I = new Uint16Array(indices);
  // Накопичені площі трикутників кожної частини: більша грань — більше пилу.
  const areas = (triangles: number[]) => {
    const sums = new Float32Array(triangles.length);
    let total = 0;
    triangles.forEach((t, i) => {
      const [a, b, c] = [I[t], I[t + 1], I[t + 2]].map((k) => k * VERTEX_STRIDE);
      const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2];
      const wx = V[c] - V[a], wy = V[c + 1] - V[a + 1], wz = V[c + 2] - V[a + 2];
      total += Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) / 2;
      sums[i] = total;
    });
    return { triangles, sums, total };
  };
  const parts = { body: areas(dusty.body), detail: areas(dusty.detail), prop: areas(dusty.prop) };

  return {
    vertices: V,
    indices: I,
    sample(out, o, part, step) {
      const { triangles, sums, total } = parts[part];
      const want = (step === undefined ? Math.random() : (step * 0.6180339887498949) % 1) * total;
      let lo = 0, hi = sums.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (sums[mid] < want) lo = mid + 1;
        else hi = mid;
      }
      const t = triangles[lo];
      let u = Math.random(), v = Math.random();
      if (u + v > 1) {
        u = 1 - u;
        v = 1 - v;
      }
      const a = I[t] * VERTEX_STRIDE, b = I[t + 1] * VERTEX_STRIDE, c = I[t + 2] * VERTEX_STRIDE;
      for (let k = 0; k < VERTEX_STRIDE; k++) out[o + k] = V[a + k] + (V[b + k] - V[a + k]) * u + (V[c + k] - V[a + k]) * v;
    },
  };
}
