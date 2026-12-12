/**
 * Малювання пилу на відеокарті (WebGL): кожна пилинка — м'який круглий диск. Пилинки змішуються
 * «екранно», як світло на фото: де пил густий, він сяє, але плавно, без білих перепалених плям. Дальні й ближні пилинки (поза «фокусом»)
 * більші й розмиті, а їхня яскравість розтікається по площі — як у знімку з малою глибиною різкості.
 * Дані пилинок рахує процесор: позиція на полотні (px), розмір (px), яскравість і розмиття (0…1).
 */

/** Чисел на пилинку: x, y, розмір, яскравість, розмиття. */
export const STRIDE = 5;

const VERTEX = `
attribute vec2 aPos;
attribute float aSize;
attribute float aAlpha;
attribute float aBlur;
uniform vec2 uRes;
uniform float uDpr;
varying float vAlpha;
varying float vBlur;
void main() {
  vec2 clip = aPos / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  float grow = 1.0 + aBlur * 4.0;
  gl_PointSize = aSize * grow * uDpr;
  // Розмита пилинка більша, тож її світло трохи розтікається по площі (але не зовсім, щоб не гаснути).
  vAlpha = aAlpha / grow;
  vBlur = aBlur;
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
  // Різка пилинка — тугий диск, розмита — м'яка пляма.
  float a = clamp(exp(-r2 * mix(5.0, 2.2, vBlur)) * vAlpha, 0.0, 1.0);
  // Колір помножений на прозорість (premultiplied) — для «екранного» змішування нижче.
  gl_FragColor = vec4(uColor * a, a);
}
`;

export interface DustGL {
  /** Перемалювати n пилинок з масиву data (по STRIDE чисел). */
  draw(data: Float32Array, n: number): void;
  /** Новий розмір полотна (CSS px) і щільність пікселів. */
  resize(width: number, height: number, dpr: number): void;
  dispose(): void;
}

/** Створює малювання пилу на полотні або повертає null, якщо WebGL недоступний. */
export function createDustGL(canvas: HTMLCanvasElement, color: string): DustGL | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const bytes = STRIDE * 4;
  const attr = (name: string, size: number, offset: number) => {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, bytes, offset * 4);
  };
  attr("aPos", 2, 0);
  attr("aSize", 1, 2);
  attr("aAlpha", 1, 3);
  attr("aBlur", 1, 4);

  const uRes = gl.getUniformLocation(program, "uRes");
  const uDpr = gl.getUniformLocation(program, "uDpr");
  const uColor = gl.getUniformLocation(program, "uColor");

  // Колір пилу з токена (#rrggbb).
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  const rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  // Нерозпізнаний колір — білий; нуль (чорний пил на світлому тлі) — справжнє значення, не помилка.
  const [red, green, blue] = rgb.map((v) => (Number.isNaN(v) ? 1 : v));
  gl.uniform3f(uColor, red, green, blue);

  // «Екранне» змішування (screen): світло накопичується, але наближається до кольору пилу плавно,
  // не перепалюючись. Прозорість полотна теж накопичується, щоб воно лягало на чорне тло.
  // Для чорного пилу це звичайне накладання: темний пил густішає на світлому тлі («Контакти»).
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_COLOR, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let capacity = 0;

  return {
    resize(width, height, dpr) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uDpr, dpr);
    },
    draw(data, n) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (data.length > capacity) {
        capacity = data.length;
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      } else {
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n * STRIDE));
      }
      gl.drawArrays(gl.POINTS, 0, n);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
