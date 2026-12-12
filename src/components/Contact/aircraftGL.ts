import { hexToRgb } from "../Process/dustGL";
import { VERTEX_STRIDE } from "./aircraftModel";
import type { AircraftModel, Vec3 } from "./aircraftModel";

/**
 * Малює літак тонкою сіткою, як креслення 3D-моделі: поверхні залиті кольором тла, тож невидимі лінії
 * сховані, а ребра сітки — згладжені лінії чорнилом однакової товщини на будь-якій відстані. Де сітка надто
 * густа (далеко чи під гострим кутом), лінії плавно зливаються в рівний тон, без мерехтіння.
 */

/** Усе, що потрібно на кадр. Поворот сцени й перспектива — ті самі, що для пилу в ContactFigure. */
export interface AircraftFrame {
  /** Місце літака й осі (уперед, униз, убік), розмір. */
  pos: Vec3;
  forward: Vec3;
  down: Vec3;
  right: Vec3;
  size: number;
  /** Поворот сцени: cos і sin навколо Y, cos і sin навколо X. */
  camera: [number, number, number, number];
  /** Відстань камери, центр сцени й масштаб, px. */
  distance: number;
  origin: [number, number];
  scale: number;
  /** Кут гвинта, радіани. */
  spin: number;
  /** Наскільки сітка проступила (0–1): від носа до хвоста, клітинка за клітинкою. */
  reveal: number;
}

const VERTEX = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aGrid;
attribute float aDark;
attribute float aProp;
uniform vec3 uPos, uForward, uDown, uRight;
uniform vec4 uCamera;
uniform vec2 uRes, uOrigin;
uniform float uSize, uScale, uDistance, uSpin;
varying vec3 vNormal;
varying vec2 vGrid;
varying float vDark;
varying float vAlong;
varying float vDepth;
vec3 turn(vec3 p) {
  float x = p.x * uCamera.x + p.z * uCamera.y;
  float z = -p.x * uCamera.y + p.z * uCamera.x;
  return vec3(x, p.y * uCamera.z - z * uCamera.w, p.y * uCamera.w + z * uCamera.z);
}
void main() {
  vec3 p = aPos, n = aNormal;
  if (aProp > 0.5) {
    float c = cos(uSpin), s = sin(uSpin);
    p.yz = vec2(p.y * c - p.z * s, p.y * s + p.z * c);
    n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c);
  }
  mat3 axes = mat3(uForward, uDown, uRight);
  vec3 q = turn(uPos + axes * p * uSize);
  float w = uDistance + q.z;
  vec2 centre = uOrigin / uRes * 2.0 - 1.0;
  vec2 xy = centre * w + q.xy * uScale * uDistance * 2.0 / uRes;
  gl_Position = vec4(xy.x, -xy.y, (w / (uDistance * 1.5) - 1.0) * w, w);
  vNormal = turn(axes * n);
  vGrid = aGrid;
  vDark = aDark;
  vAlong = (1.0 - aPos.x) * 0.5;
  vDepth = w / uDistance;
}
`;

const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec3 uInk, uPaper;
uniform float uDpr, uReveal;
varying vec3 vNormal;
varying vec2 vGrid;
varying float vDark;
varying float vAlong;
varying float vDepth;
void main() {
  // Проступає від носа до хвоста; у кожної клітинки — своя мить.
  vec2 cell = floor(vGrid);
  float own = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
  if (uReveal < 1.0 && vAlong * 0.75 + own * 0.25 > uReveal) discard;

  vec3 n = normalize(vNormal);
  if (n.z > 0.0) n = -n;
  float lit = max(0.0, dot(n, normalize(vec3(-0.45, -0.8, -0.5))));
  float rim = pow(1.0 - abs(n.z), 3.0);

  // Лінії сітки сталої товщини; надто густі — рівний тон.
  vec2 dens = max(fwidth(vGrid), 1e-5);
  vec2 far = abs(fract(vGrid - 0.5) - 0.5) / dens;
  float half_ = 0.34 * uDpr * mix(1.0, 0.7, smoothstep(0.8, 1.35, vDepth));
  vec2 sharp = 1.0 - smoothstep(half_ - 0.5, half_ + 0.75, far);
  vec2 tone = clamp(dens * half_ * 2.0, 0.0, 1.0);
  vec2 wires = mix(sharp, tone, smoothstep(0.22, 0.5, dens));
  float wire = max(wires.x, wires.y);

  // Легкий тон тіні під сіткою дає об'єм; далекі частини блідіші.
  float shade = (1.0 - lit) * 0.055 + rim * 0.16;
  float air = mix(1.0, 0.72, smoothstep(0.9, 1.4, vDepth));
  float amount = clamp(shade + wire * (0.58 + 0.3 * rim) * air, 0.0, 1.0);
  amount = mix(amount, clamp(0.98 - lit * 0.3 * (1.0 - wire), 0.0, 1.0), vDark);
  gl_FragColor = vec4(mix(uPaper, uInk, amount), 1.0);
}
`;

export interface AircraftGL {
  draw(frame: AircraftFrame): void;
  resize(width: number, height: number, dpr: number): void;
  dispose(): void;
}

/** Створює малювання літака на полотні пилу (той самий контекст) або null, якщо відеокарта цього не вміє. */
export function createAircraftGL(canvas: HTMLCanvasElement, model: AircraftModel, ink: string, paper: string): AircraftGL | null {
  const gl = canvas.getContext("webgl");
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source.trim());
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    console.warn("Літак: шейдер не зібрався", gl.getShaderInfoLog(shader));
    return null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX), fs = compile(gl.FRAGMENT_SHADER, FRAGMENT), program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const vertexBuffer = gl.createBuffer(), indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, model.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.indices, gl.STATIC_DRAW);

  const attributes = (
    [
      ["aPos", 3, 0],
      ["aNormal", 3, 3],
      ["aGrid", 2, 6],
      ["aDark", 1, 8],
      ["aProp", 1, 9],
    ] as const
  ).map(([name, size, offset]) => ({ at: gl.getAttribLocation(program, name), size, offset }));
  const u = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    pos: u("uPos"), forward: u("uForward"), down: u("uDown"), right: u("uRight"), camera: u("uCamera"), res: u("uRes"), origin: u("uOrigin"),
    size: u("uSize"), scale: u("uScale"), distance: u("uDistance"), spin: u("uSpin"), dpr: u("uDpr"), reveal: u("uReveal"), ink: u("uInk"), paper: u("uPaper"),
  };
  gl.useProgram(program);
  gl.uniform3fv(at.ink, hexToRgb(ink));
  gl.uniform3fv(at.paper, hexToRgb(paper));

  return {
    resize(width, height, dpr) {
      gl.useProgram(program);
      gl.uniform2f(at.res, width, height);
      gl.uniform1f(at.dpr, dpr);
    },
    draw(f) {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      for (const a of attributes) {
        gl.enableVertexAttribArray(a.at);
        gl.vertexAttribPointer(a.at, a.size, gl.FLOAT, false, VERTEX_STRIDE * 4, a.offset * 4);
      }
      gl.uniform3fv(at.pos, f.pos);
      gl.uniform3fv(at.forward, f.forward);
      gl.uniform3fv(at.down, f.down);
      gl.uniform3fv(at.right, f.right);
      gl.uniform4fv(at.camera, f.camera);
      gl.uniform2fv(at.origin, f.origin);
      gl.uniform1f(at.size, f.size);
      gl.uniform1f(at.scale, f.scale);
      gl.uniform1f(at.distance, f.distance);
      gl.uniform1f(at.spin, f.spin);
      gl.uniform1f(at.reveal, f.reveal);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.drawElements(gl.TRIANGLES, model.indices.length, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      for (const a of attributes) gl.disableVertexAttribArray(a.at);
    },
    dispose() {
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
