import { hexToRgb } from "../Process/dustGL";
import { VERTEX_STRIDE } from "./aircraftModel";
import type { AircraftModel, Vec3 } from "./aircraftModel";

/**
 * Малює літак із пилу, як фігури «Процесу»: десятки тисяч м'яких пилинок на поверхні моделі, тінь і
 * світло — густиною й темрявою пилу, краї чіткіші, далекі частини розмиті. Місце кожної пилинки рахує
 * відеокарта. Сама модель невидима: вона лише закриває пил позаду себе (буфер глибини), тож літак не
 * просвічує.
 */

/** Пилинок на корпусі, на дрібних деталях (шви, розтяжки, колеса) і на гвинті. */
const BODY = 30000;
const DETAIL = 9000;
const PROP = 3500;
/** Чисел на пилинку: позиція (3), нормаль (3), темність, гвинт, випадкові: старт x, y, затримка, зерно. */
const DUST_STRIDE = 12;

/** Усе, що потрібно на кадр. Поворот сцени й перспектива — ті самі, що для решти пилу в ContactFigure. */
export interface AircraftFrame {
  /** Місце літака й осі (уперед, униз, убік), розмір. */
  pos: Vec3;
  forward: Vec3;
  down: Vec3;
  right: Vec3;
  size: number;
  /** Поворот сцени: cos і sin навколо Y, cos і sin навколо X. */
  camera: [number, number, number, number];
  /** Відстань камери, площина фокуса, центр сцени й масштаб, px. */
  distance: number;
  focus: number;
  origin: [number, number];
  scale: number;
  /** Кут гвинта, радіани. */
  spin: number;
  /** Збирання: 0 — пил розкиданий по блоку, 1 — літак зібраний. */
  gather: number;
  /** Вітер курсора: місце, сила (px) і рух курсора. */
  wind: [number, number, number];
  gust: [number, number];
  /** Розмір пилинки: 1 — як у «Контактах», менше — дрібніше й чіткіше. */
  grain?: number;
  /** Різкість краю пилинки: 1 — м'яка пляма, більше — твердіша крапка. */
  crisp?: number;
  /** Скільки розмивати далеке й близьке: 1 — як на фото, 0 — усе різке. */
  haze?: number;
  /** М'якість тіні: 0 — контрастно, як літак, 1 — світлі розсіяні тіні без чорних країв. */
  soft?: number;
  /** Густина тону: 1 — повна, менше — світліше (коли пилинок дуже багато). */
  shade?: number;
}

/** Спільне для моделі й пилинок: місце точки літака в сцені. */
const PLACE = `
uniform vec3 uPos, uForward, uDown, uRight;
uniform vec4 uCamera;
uniform vec2 uRes, uOrigin;
uniform float uSize, uScale, uDistance, uSpin;
vec3 turn(vec3 p) {
  float x = p.x * uCamera.x + p.z * uCamera.y;
  float z = -p.x * uCamera.y + p.z * uCamera.x;
  return vec3(x, p.y * uCamera.z - z * uCamera.w, p.y * uCamera.w + z * uCamera.z);
}
vec3 prop(vec3 p, float on) {
  if (on < 0.5) return p;
  float c = cos(uSpin), s = sin(uSpin);
  return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}
vec3 axes(vec3 p) { return uForward * p.x + uDown * p.y + uRight * p.z; }
`;

const SOLID_VERTEX = `
attribute vec3 aPos;
attribute float aProp;
${PLACE}
void main() {
  vec3 q = turn(uPos + axes(prop(aPos, aProp)) * uSize);
  float w = uDistance + q.z;
  vec2 xy = (uOrigin / uRes * 2.0 - 1.0) * w + q.xy * uScale * uDistance * 2.0 / uRes;
  gl_Position = vec4(xy.x, -xy.y, (w / (uDistance * 1.5) - 1.0) * w, w);
}
`;
const SOLID_FRAGMENT = `
precision mediump float;
void main() { gl_FragColor = vec4(0.0); }
`;

const DUST_VERTEX = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute float aDark;
attribute float aProp;
attribute vec4 aSeed;
${PLACE}
uniform float uFocus, uGather, uDpr, uGrain, uHaze, uSoft, uShade;
uniform vec3 uWind;
uniform vec2 uGust;
varying float vAlpha;
varying float vBlur;
void main() {
  vec3 q = turn(uPos + axes(prop(aPos, aProp)) * uSize);
  vec3 n = normalize(turn(axes(prop(aNormal, aProp))));
  float w = max(uDistance * 0.35, uDistance + q.z);
  float persp = uDistance / w;
  vec2 target = uOrigin + q.xy * uScale * persp;

  // Злітається у свій момент, легкою дугою, з плавним стартом і зупинкою.
  float t = clamp((uGather - aSeed.z * 0.36) / 0.4, 0.0, 1.0);
  float m = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  float arc = sin(m * 3.14159) * (aSeed.w - 0.5) * 70.0;
  vec2 at = mix(aSeed.xy * uRes, target, m) + vec2(arc, -abs(arc) * 0.5);

  // Вітер курсора розсуває пил; що далі від курсора, то слабше.
  vec2 off = at - uWind.xy;
  float d = length(off);
  float q2 = max(0.0, 1.0 - d / 150.0);
  q2 *= q2;
  at += (off / max(d, 1.0) * uWind.z * (0.5 + aSeed.w) + uGust) * q2;

  // Світло: темний пил на світлому тлі — де світла менше, там густіше; край фігури чіткіший.
  float whole = smoothstep(0.74, 0.86, uGather);
  float front = smoothstep(0.12, -0.1, n.z);
  float lit = max(0.0, dot(n, normalize(vec3(-0.5, -0.8, -0.6))));
  float edge = 1.0 - abs(n.z);
  float tone = 0.1 + 0.85 * pow(1.0 - lit, 1.5) + 0.75 * pow(edge, 2.6) + aDark * 0.7;
  // Розсіяне світло: тінь росте поступово від освітленого боку до затіненого, край ледь помітний.
  float wrap = 0.5 - 0.5 * dot(n, normalize(vec3(-0.5, -0.8, -0.6)));
  tone = mix(tone, 0.07 + 1.05 * pow(wrap, 1.9) + 0.16 * pow(edge, 3.0) + aDark * 0.75, uSoft);
  float face = mix(mix(0.22, 1.0, front), front, whole);
  vAlpha = min(1.0, tone * face * (0.65 + aSeed.w * 0.6)) * (0.3 + 0.7 * m);

  float blur = clamp((abs(q.z - uFocus) - 0.35) * 0.32 * uHaze, 0.0, 1.0);
  float grow = 1.0 + blur * 4.0;
  vBlur = blur;
  vAlpha *= uShade / grow;
  gl_PointSize = (1.15 + persp * 0.75) * (0.75 + aSeed.w * 0.5) * grow * uGrain * uDpr;

  vec2 clip = at / uRes * 2.0 - 1.0;
  // Трохи ближче за поверхню, на якій лежить, щоб вона сама себе не закривала.
  gl_Position = vec4(clip.x, -clip.y, (uDistance + q.z) / (uDistance * 1.5) - 1.0 - 0.004, 1.0);
}
`;
const DUST_FRAGMENT = `
precision mediump float;
uniform vec3 uInk;
uniform float uCrisp;
varying float vAlpha;
varying float vBlur;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d) * 4.0;
  if (r2 > 1.0) discard;
  float a = exp(-pow(r2, uCrisp) * mix(5.0, 2.2, vBlur)) * vAlpha;
  gl_FragColor = vec4(uInk * a, a);
}
`;

export interface AircraftGL {
  /** Закрити собою пил, що позаду: пише лише глибину, нічого не малює. */
  mask(frame: AircraftFrame): void;
  /** Намалювати літак із пилу. */
  draw(frame: AircraftFrame): void;
  resize(width: number, height: number, dpr: number): void;
  dispose(): void;
}

/** Скільки пилинок узяти з кожної частини моделі. */
export interface DustCounts {
  body: number;
  detail: number;
  prop: number;
  /** Розкласти пил рівно, а не випадково: чіткіша форма. */
  even?: boolean;
}

/**
 * Створює малювання моделі з пилу на полотні пилу (той самий контекст) або null, якщо відеокарта цього не вміє.
 * Модель — літак або будь-яка інша тієї самої будови (цифри «404»); менша на екрані — менше пилинок (`counts`).
 */
export function createAircraftGL(
  canvas: HTMLCanvasElement,
  model: AircraftModel,
  ink: string,
  counts: DustCounts = { body: BODY, detail: DETAIL, prop: PROP },
): AircraftGL | null {
  const gl = canvas.getContext("webgl");
  if (!gl) return null;

  const build = (vertex: string, fragment: string) => {
    const program = gl.createProgram();
    if (!program) return null;
    const shaders = [gl.createShader(gl.VERTEX_SHADER), gl.createShader(gl.FRAGMENT_SHADER)];
    for (const [i, shader] of shaders.entries()) {
      if (!shader) return null;
      gl.shaderSource(shader, i ? fragment : vertex);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("Літак: шейдер не зібрався", gl.getShaderInfoLog(shader));
        return null;
      }
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    const names = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!names.has(name)) names.set(name, gl.getUniformLocation(program, name));
      return names.get(name) ?? null;
    };
    const dispose = () => {
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
    };
    return { program, at, dispose };
  };
  type Built = NonNullable<ReturnType<typeof build>>;
  const solid = build(SOLID_VERTEX, SOLID_FRAGMENT), dust = build(DUST_VERTEX, DUST_FRAGMENT);
  if (!solid || !dust) return null;

  const COUNT = counts.body + counts.detail + counts.prop;
  const specks = new Float32Array(COUNT * DUST_STRIDE);
  for (let i = 0; i < COUNT; i++) {
    const o = i * DUST_STRIDE;
    model.sample(specks, o, i < counts.body ? "body" : i < counts.body + counts.detail ? "detail" : "prop", counts.even ? i + 1 : undefined);
    for (let k = 8; k < 12; k++) specks[o + k] = Math.random();
  }

  const vertexBuffer = gl.createBuffer(), indexBuffer = gl.createBuffer(), dustBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, model.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.indices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, specks, gl.STATIC_DRAW);

  gl.useProgram(dust.program);
  gl.uniform3fv(dust.at("uInk"), hexToRgb(ink));

  /** Вмикає атрибути програми, малює й вимикає: на полотні малює ще решта пилу. */
  const run = (built: Built, buffer: WebGLBuffer | null, stride: number, layout: [string, number, number][], f: AircraftFrame, paint: () => void) => {
    const { program, at } = built;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const used = layout.map(([name, size, offset]) => {
      const a = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, size, gl.FLOAT, false, stride * 4, offset * 4);
      return a;
    });
    gl.uniform3fv(at("uPos"), f.pos);
    gl.uniform3fv(at("uForward"), f.forward);
    gl.uniform3fv(at("uDown"), f.down);
    gl.uniform3fv(at("uRight"), f.right);
    gl.uniform4fv(at("uCamera"), f.camera);
    gl.uniform2fv(at("uOrigin"), f.origin);
    gl.uniform1f(at("uSize"), f.size);
    gl.uniform1f(at("uScale"), f.scale);
    gl.uniform1f(at("uDistance"), f.distance);
    gl.uniform1f(at("uSpin"), f.spin);
    gl.enable(gl.DEPTH_TEST);
    paint();
    gl.disable(gl.DEPTH_TEST);
    used.forEach((a) => gl.disableVertexAttribArray(a));
  };

  return {
    resize(width, height, dpr) {
      for (const { program, at } of [solid, dust]) {
        gl.useProgram(program);
        gl.uniform2f(at("uRes"), width, height);
      }
      gl.uniform1f(dust.at("uDpr"), dpr);
    },
    mask(f) {
      run(solid, vertexBuffer, VERTEX_STRIDE, [["aPos", 3, 0], ["aProp", 1, 7]], f, () => {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        gl.colorMask(false, false, false, false);
        gl.drawElements(gl.TRIANGLES, model.indices.length, gl.UNSIGNED_SHORT, 0);
        gl.colorMask(true, true, true, true);
      });
    },
    draw(f) {
      run(dust, dustBuffer, DUST_STRIDE, [["aPos", 3, 0], ["aNormal", 3, 3], ["aDark", 1, 6], ["aProp", 1, 7], ["aSeed", 4, 8]], f, () => {
        gl.uniform1f(dust.at("uFocus"), f.focus);
        gl.uniform1f(dust.at("uGather"), f.gather);
        gl.uniform1f(dust.at("uGrain"), f.grain ?? 1);
        gl.uniform1f(dust.at("uCrisp"), f.crisp ?? 1);
        gl.uniform1f(dust.at("uHaze"), f.haze ?? 1);
        gl.uniform1f(dust.at("uSoft"), f.soft ?? 0);
        gl.uniform1f(dust.at("uShade"), f.shade ?? 1);
        gl.uniform3fv(dust.at("uWind"), f.wind);
        gl.uniform2fv(dust.at("uGust"), f.gust);
        gl.depthMask(false);
        gl.drawArrays(gl.POINTS, 0, COUNT);
        gl.depthMask(true);
      });
    },
    dispose() {
      [vertexBuffer, indexBuffer, dustBuffer].forEach((b) => gl.deleteBuffer(b));
      solid.dispose();
      dust.dispose();
    },
  };
}
