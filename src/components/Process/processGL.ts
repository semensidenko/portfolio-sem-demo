/**
 * Фігури «Процесу» на телефоні: кожну пилинку рахує відеокарта, а не процесор, тож прокрутка лишається плавною
 * навіть із густим пилом. Форма, світло, глибина різкості й перетікання — ті самі, що в ProcessStages на
 * комп'ютері; вітер від пальця простіший: пил розступається довкола точки й сходиться, коли палець забрали.
 */

/** Найбільше рухомих частин у фігурі. */
const PARTS = 5;
/** Чисел на пилинку у формі: позиція, нормаль, номер частини. */
const POINT = 7;

const VERTEX = `
attribute vec3 aPosA; attribute vec3 aNorA; attribute float aPartA;
attribute vec3 aPosB; attribute vec3 aNorB; attribute float aPartB;
attribute vec3 aRand; // затримка старту, зернистість, номер
uniform vec4 uPartsA[${PARTS}]; // cos, sin, зсув x, зсув y
uniform vec4 uPartsB[${PARTS}];
uniform float uMix;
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
void main() {
  vec4 ma = uPartsA[int(aPartA + 0.5)], mb = uPartsB[int(aPartB + 0.5)];
  float t = clamp((uMix - aRand.x) / 0.55, 0.0, 1.0);
  float m = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  // Під час переходу пилинки злітають трохи вгору й убік — пил «пересипається».
  float lift = sin(m * 3.14159265) * 0.18;
  vec3 p = mix(spin(aPosA, ma) + vec3(ma.zw, 0.0), spin(aPosB, mb) + vec3(mb.zw, 0.0), m);
  p += vec3(sin(aRand.z * 3.7) * lift, -lift * 0.6, cos(aRand.z * 5.1) * lift);
  p = turn(p);
  vec3 n = normalize(turn(mix(spin(aNorA, ma), spin(aNorB, mb), m)) + vec3(0.0, 0.0, 1e-5));

  float persp = uCamera.x / max(uCamera.x * 0.35, uCamera.x + p.z * uCamera.y);
  vec2 at = uPlace.xy + p.xy * uPlace.z * persp;
  vec2 away = at - uWind.xy;
  float far = length(away), q = max(0.0, 1.0 - far / uWind.z);
  at += away / max(far, 1.0) * q * uWind.w * (0.7 + aRand.y * 0.35);

  float diffuse = max(0.0, dot(n, uLight));
  float shine = pow(max(0.0, dot(n, uShine)), 22.0);
  float r = 1.0 - abs(n.z), rim = r * r * r;
  float front = 0.14 + 0.86 * smoothstep(0.0, 1.0, (0.35 - n.z) / 0.4);
  float depth = clamp(1.15 - p.z * 0.5, 0.45, 1.0);
  float glint = 1.0 + 0.3 * smoothstep(0.0, 1.0, (shine - 0.2) / 0.4);
  float blur = clamp((abs(p.z - uCamera.z) - 0.25) * 0.7, 0.0, 1.0);
  float grow = 1.0 + blur * 4.0;

  vec2 clip = at / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = (1.7 + persp * 0.9) * (0.8 + aRand.y * 0.35) * glint * uCamera.w * grow * uDpr;
  vAlpha = min(1.0, (0.05 + 0.55 * diffuse + 0.5 * shine + 0.22 * rim) * front * depth * aRand.y * 1.45 + 0.05) / grow;
  vBlur = blur;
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
  width: number;
  height: number;
  dpr: number;
}

export interface ProcessGL {
  /** Домальовує фігуру поверх того, що вже на полотні (полотно й змішування готує dustGL). */
  draw(frame: ProcessFrame): void;
  dispose(): void;
}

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
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  const shaders = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((type, i) => {
    const shader = gl.createShader(type);
    if (shader) {
      gl.shaderSource(shader, i ? FRAGMENT : VERTEX);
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
  const random = new Float32Array(count * 3);
  // Номер — за модулем: на великих числах sin у відеокарті телефона втрачає точність.
  for (let i = 0; i < count; i++) random.set([Math.random() * 0.35, 0.85 + Math.random() * 0.3, i % 97], i * 3);
  const randomBuffer = fill(random);

  const attribute = (name: string) => gl.getAttribLocation(program, name);
  const at = {
    a: [attribute("aPosA"), attribute("aNorA"), attribute("aPartA")],
    b: [attribute("aPosB"), attribute("aNorB"), attribute("aPartB")],
    random: attribute("aRand"),
  };
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    partsA: uniform("uPartsA"), partsB: uniform("uPartsB"), mix: uniform("uMix"), turn: uniform("uTurn"),
    place: uniform("uPlace"), wind: uniform("uWind"), res: uniform("uRes"), dpr: uniform("uDpr"),
  };
  gl.useProgram(program);
  gl.uniform3fv(uniform("uColor"), color);
  gl.uniform3fv(uniform("uLight"), light);
  gl.uniform3fv(uniform("uShine"), shine);
  gl.uniform4fv(uniform("uCamera"), camera);

  const bindShape = (buffer: WebGLBuffer | null, [position, normal, part]: number[]) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [where, size, offset] of [[position, 3, 0], [normal, 3, 3], [part, 1, 6]]) {
      gl.enableVertexAttribArray(where);
      gl.vertexAttribPointer(where, size, gl.FLOAT, false, POINT * 4, offset * 4);
    }
  };

  return {
    draw({ a, b, mix, partsA, partsB, turn, place, wind, width, height, dpr }) {
      gl.useProgram(program);
      bindShape(shapes[a], at.a);
      bindShape(shapes[b], at.b);
      gl.bindBuffer(gl.ARRAY_BUFFER, randomBuffer);
      gl.enableVertexAttribArray(at.random);
      gl.vertexAttribPointer(at.random, 3, gl.FLOAT, false, 0, 0);
      gl.uniform4fv(u.partsA, partsA);
      gl.uniform4fv(u.partsB, partsB);
      gl.uniform1f(u.mix, mix);
      gl.uniform4fv(u.turn, turn);
      gl.uniform3fv(u.place, place);
      gl.uniform4fv(u.wind, wind);
      gl.uniform2f(u.res, width, height);
      gl.uniform1f(u.dpr, dpr);
      gl.drawArrays(gl.POINTS, 0, count);
      // На полотні малює ще вільний пил зі своїми атрибутами.
      for (const where of [...at.a, ...at.b, at.random]) gl.disableVertexAttribArray(where);
    },
    dispose() {
      for (const buffer of [...shapes, randomBuffer]) gl.deleteBuffer(buffer);
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
    },
  };
}
