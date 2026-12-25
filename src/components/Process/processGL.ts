/**
 * Фігури «Процесу» на телефоні: кожну пилинку рахує відеокарта, а не процесор, тож прокрутка лишається плавною
 * навіть із густим пилом. Форма, світло, глибина різкості й перетікання — ті самі, що в ProcessStages на
 * комп'ютері; вітер від пальця простіший: пил розступається довкола точки й сходиться, коли палець забрали.
 */

/** Найбільше рухомих частин у фігурі. */
const PARTS = 5;
/** Чисел на пилинку у формі: позиція, нормаль, номер частини. */
const POINT = 7;

/** Спільне для обох програм: рух частин, поворот, перспектива й світло пилинки. */
const COMMON = `
attribute vec3 aPosB; attribute vec3 aNorB; attribute float aPartB;
attribute vec4 aRand; // затримка старту, зернистість, номер, чи складається з тексту
uniform vec4 uPartsB[${PARTS}]; // cos, sin, зсув x, зсув y
uniform vec4 uTurn; // cos Y, sin Y, cos X, sin X
uniform vec3 uPlace; // центр x, y і масштаб, px
uniform vec4 uCamera; // відстань, глибина, фокус, розмір пилинки
uniform vec4 uWind; // точка x, y, радіус, сила (px)
uniform vec3 uLight;
uniform vec3 uShine;
uniform vec2 uRes;
uniform float uDpr;
varying float vAlpha;
varying float vBlur;

vec3 spin(vec3 p, vec4 m) { return vec3(p.x * m.x + p.z * m.y, p.y, -p.x * m.y + p.z * m.x); }
vec3 turn(vec3 p) {
  float x = p.x * uTurn.x + p.z * uTurn.y;
  float z = -p.x * uTurn.y + p.z * uTurn.x;
  return vec3(x, p.y * uTurn.z - z * uTurn.w, p.y * uTurn.w + z * uTurn.z);
}
float soft(float t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
float perspective(vec3 p) { return uCamera.x / max(uCamera.x * 0.35, uCamera.x + p.z * uCamera.y); }
vec2 screen(vec3 p) {
  vec2 at = uPlace.xy + p.xy * uPlace.z * perspective(p);
  vec2 away = at - uWind.xy;
  float far = length(away), q = max(0.0, 1.0 - far / uWind.z);
  return at + away / max(far, 1.0) * q * uWind.w * (0.7 + aRand.y * 0.35);
}
/** Яскравість, розмір (px) і розмиття пилинки на поверхні. */
vec3 grain(vec3 p, vec3 n) {
  float diffuse = max(0.0, dot(n, uLight));
  float shine = pow(max(0.0, dot(n, uShine)), 22.0);
  float r = 1.0 - abs(n.z), rim = r * r * r;
  float front = 0.14 + 0.86 * smoothstep(0.0, 1.0, (0.35 - n.z) / 0.4);
  float depth = clamp(1.15 - p.z * 0.5, 0.45, 1.0);
  float glint = 1.0 + 0.3 * smoothstep(0.0, 1.0, (shine - 0.2) / 0.4);
  float blur = clamp((abs(p.z - uCamera.z) - 0.25) * 0.7, 0.0, 1.0);
  float light = min(1.0, (0.05 + 0.55 * diffuse + 0.5 * shine + 0.22 * rim) * front * depth * aRand.y * 1.45 + 0.05);
  return vec3(light, (1.7 + perspective(p) * 0.9) * (0.8 + aRand.y * 0.35) * glint * uCamera.w, blur);
}
void place(vec2 at, vec3 g) {
  float grow = 1.0 + g.z * 4.0;
  vec2 clip = at / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = g.y * grow * uDpr;
  vAlpha = g.x / grow;
  vBlur = g.z;
}
`;

const VERTEX = COMMON + `
attribute vec3 aPosA; attribute vec3 aNorA; attribute float aPartA;
uniform vec4 uPartsA[${PARTS}];
uniform float uMix;
uniform float uHide; // пилинки, замість яких летить текст
void main() {
  vec4 ma = uPartsA[int(aPartA + 0.5)], mb = uPartsB[int(aPartB + 0.5)];
  float m = soft(clamp((uMix - aRand.x) / 0.55, 0.0, 1.0));
  // Під час переходу пилинки злітають трохи вгору й убік — пил «пересипається».
  float lift = sin(m * 3.14159265) * 0.18;
  vec3 p = mix(spin(aPosA, ma) + vec3(ma.zw, 0.0), spin(aPosB, mb) + vec3(mb.zw, 0.0), m);
  p = turn(p + vec3(sin(aRand.z * 3.7) * lift, -lift * 0.6, cos(aRand.z * 5.1) * lift));
  vec3 n = normalize(turn(mix(spin(aNorA, ma), spin(aNorB, mb), m)) + vec3(0.0, 0.0, 1e-5));
  vec3 g = grain(p, n);
  g.x *= 1.0 - aRand.w * uHide;
  place(screen(p), g);
}
`;

/** Назва кроку: пилинки лежать на літерах, злітають і стають на свої місця в новій фігурі. */
const TEXT_VERTEX = COMMON + `
attribute vec2 aText;
uniform vec3 uText; // лівий верхній кут напису, px, і його ширина
uniform float uTime; // частка переходу, 0…1
void main() {
  vec4 mb = uPartsB[int(aPartB + 0.5)];
  vec3 p = turn(spin(aPosB, mb) + vec3(mb.zw, 0.0));
  vec3 n = normalize(turn(spin(aNorB, mb)) + vec3(0.0, 0.0, 1e-5));
  // Напис осипається зліва направо, кожна пилинка — у свій момент.
  float start = 0.04 + aRand.x * 0.75 + aText.x / max(uText.z, 1.0) * 0.14;
  float m = soft(clamp((uTime - start) / 0.5, 0.0, 1.0));
  float air = sin(m * 3.14159265);
  vec2 at = mix(uText.xy + aText, screen(p), m);
  at += vec2(sin(aRand.z * 3.7 + m * 3.0) * 26.0, cos(aRand.z * 5.1) * 14.0) * air;
  vec3 g = grain(p, n);
  g.x = mix(0.85 * aRand.y, g.x, m) + air * 0.12;
  g.y = mix(1.9, g.y, m);
  g.z *= m;
  // З'являється, коли гасне сам напис; наприкінці передає місце таким самим пилинкам фігури.
  g.x *= smoothstep(0.0, 0.07, uTime) * (1.0 - smoothstep(0.92, 1.0, uTime));
  place(at, g);
}
`;

const FRAGMENT = `
precision mediump float;
uniform vec3 uColor;
varying float vAlpha;
varying float vBlur;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d) * 4.0;
  if (r2 > 1.0) discard;
  float a = clamp(exp(-r2 * mix(5.0, 2.2, vBlur)) * vAlpha, 0.0, 1.0);
  gl_FragColor = vec4(uColor * a, a);
}
`;

export interface ProcessFrame {
  /** Фігура, з якої перетікає пил, наступна й частка шляху між ними (0…1). */
  a: number;
  b: number;
  mix: number;
  /** Рухи частин обох фігур: по 4 числа (cos, sin, зсув x, зсув y). */
  partsA: Float32Array;
  partsB: Float32Array;
  /** cos Y, sin Y, cos X, sin X. */
  turn: [number, number, number, number];
  /** Центр фігури й масштаб, px. */
  place: [number, number, number];
  /** Точка пальця, радіус і сила вітру, px. */
  wind: [number, number, number, number];
  /** Назва кроку, що розсипається: котра, де стоїть, ширина й частка переходу. Без неї — лише фігури. */
  text?: { index: number; x: number; y: number; width: number; time: number; into: "a" | "b" };
  width: number;
  height: number;
  dpr: number;
}

export interface ProcessGL {
  /** Домальовує фігуру поверх того, що вже на полотні (полотно й змішування готує dustGL). */
  draw(frame: ProcessFrame): void;
  /** Точки на літерах назв кроків (x, y), по TEXT_COUNT на назву; null — назву не розсипаємо. */
  setTexts(texts: (Float32Array | null)[]): void;
  dispose(): void;
}

/** Пилинок у назві кроку: стільки ж місць у фігурі складається саме з неї. */
export const TEXT_COUNT = 4500;

export interface ProcessGLOptions {
  /** Точки кожної фігури: позиція й нормаль (по 6 чисел). */
  points: Float32Array[];
  /** Номер частини кожної точки. */
  parts: Uint8Array[];
  color: [number, number, number];
  light: number[];
  shine: number[];
  /** Відстань камери, глибина, площина фокуса, розмір пилинки. */
  camera: [number, number, number, number];
}

/** Рухи частин однієї фігури для ProcessFrame. */
export const createParts = () => new Float32Array(PARTS * 4);

/** Готує фігури у пам'яті відеокарти або повертає null, якщо не вийшло (тоді пил рахує процесор). */
export function createProcessGL(canvas: HTMLCanvasElement, { points, parts, color, light, shine, camera }: ProcessGLOptions): ProcessGL | null {
  const gl = canvas.getContext("webgl");
  if (!gl) return null;

  const build = (vertex: string) => {
    const program = gl.createProgram();
    if (!program) return null;
    const shaders = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((type, i) => {
      const shader = gl.createShader(type);
      if (shader) {
        gl.shaderSource(shader, i ? FRAGMENT : vertex);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      return shader;
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Процес: шейдер не зібрався", shaders.map((s) => s && gl.getShaderInfoLog(s)).join(" "));
      return null;
    }
    const names = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!names.has(name)) names.set(name, gl.getUniformLocation(program, name));
      return names.get(name) ?? null;
    };
    gl.useProgram(program);
    gl.uniform3fv(at("uColor"), color);
    gl.uniform3fv(at("uLight"), light);
    gl.uniform3fv(at("uShine"), shine);
    gl.uniform4fv(at("uCamera"), camera);
    const dispose = () => {
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
    };
    return { program, at, attribute: (name: string) => gl.getAttribLocation(program, name), dispose };
  };
  const figure = build(VERTEX), letters = build(TEXT_VERTEX);
  if (!figure) return null;

  const count = parts[0].length;
  const fill = (data: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const shapes = points.map((source, s) => {
    const data = new Float32Array(count * POINT);
    for (let i = 0; i < count; i++) {
      data.set(source.subarray(i * 6, i * 6 + 6), i * POINT);
      data[i * POINT + 6] = parts[s][i];
    }
    return fill(data);
  });
  const random = new Float32Array(count * 4);
  // Номер — за модулем: на великих числах sin у відеокарті телефона втрачає точність.
  for (let i = 0; i < count; i++) random.set([Math.random() * 0.35, 0.85 + Math.random() * 0.3, i % 97, i < TEXT_COUNT ? 1 : 0], i * 4);
  const randomBuffer = fill(random);
  let texts: (WebGLBuffer | null)[] = [];

  type Built = NonNullable<ReturnType<typeof build>>;
  let enabled: number[] = [];
  const bind = (buffer: WebGLBuffer | null, stride: number, list: [number, number, number][]) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [where, size, offset] of list) {
      gl.enableVertexAttribArray(where);
      gl.vertexAttribPointer(where, size, gl.FLOAT, false, stride * 4, offset * 4);
      enabled.push(where);
    }
  };
  const bindShape = (built: Built, buffer: WebGLBuffer | null, side: "A" | "B") =>
    bind(buffer, POINT, [
      [built.attribute("aPos" + side), 3, 0],
      [built.attribute("aNor" + side), 3, 3],
      [built.attribute("aPart" + side), 1, 6],
    ]);
  const common = (built: Built, { turn, place, wind, width, height, dpr }: ProcessFrame, target: Float32Array) => {
    gl.useProgram(built.program);
    bind(randomBuffer, 4, [[built.attribute("aRand"), 4, 0]]);
    gl.uniform4fv(built.at("uPartsB"), target);
    gl.uniform4fv(built.at("uTurn"), turn);
    gl.uniform3fv(built.at("uPlace"), place);
    gl.uniform4fv(built.at("uWind"), wind);
    gl.uniform2f(built.at("uRes"), width, height);
    gl.uniform1f(built.at("uDpr"), dpr);
  };
  /** На полотні малює ще вільний пил зі своїми атрибутами. */
  const release = () => {
    for (const where of enabled) gl.disableVertexAttribArray(where);
    enabled = [];
  };
  const ramp = (from: number, to: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };

  return {
    setTexts(next) {
      texts.forEach((buffer) => gl.deleteBuffer(buffer));
      texts = next.map((points) => (points ? fill(points) : null));
    },
    draw(frame) {
      const { a, b, mix, partsA, partsB, text } = frame;
      const source = text && letters ? texts[text.index] : null;

      common(figure, frame, partsB);
      bindShape(figure, shapes[a], "A");
      bindShape(figure, shapes[b], "B");
      gl.uniform4fv(figure.at("uPartsA"), partsA);
      gl.uniform1f(figure.at("uMix"), mix);
      gl.uniform1f(figure.at("uHide"), text && source ? ramp(0, 0.3, text.time) * (1 - ramp(0.92, 1, text.time)) : 0);
      gl.drawArrays(gl.POINTS, 0, count);
      release();

      if (!text || !source || !letters) return;
      common(letters, frame, text.into === "b" ? partsB : partsA);
      bindShape(letters, shapes[text.into === "b" ? b : a], "B");
      bind(source, 2, [[letters.attribute("aText"), 2, 0]]);
      gl.uniform3f(letters.at("uText"), text.x, text.y, text.width);
      gl.uniform1f(letters.at("uTime"), text.time);
      gl.drawArrays(gl.POINTS, 0, TEXT_COUNT);
      release();
    },
    dispose() {
      for (const buffer of [...shapes, ...texts, randomBuffer]) gl.deleteBuffer(buffer);
      figure.dispose();
      letters?.dispose();
    },
  };
}
