/** Випадкові точки на літерах напису: x, y у px від лівого верхнього кута елемента. Рядки — ті самі, що в розмітці. */
export function sampleText(element: HTMLElement, count: number): Float32Array | null {
  const box = element.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  const DENSITY = 2;
  canvas.width = Math.ceil(box.width * DENSITY);
  canvas.height = Math.ceil(box.height * DENSITY);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx || !canvas.width || !canvas.height) return null;

  const style = getComputedStyle(element);
  ctx.scale(DENSITY, DENSITY);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.textBaseline = "middle";
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const r = range.getBoundingClientRect(), width = ctx.measureText(word[0]).width;
      if (!width) continue;
      ctx.save();
      ctx.translate(r.left - box.left, r.top - box.top + r.height / 2);
      // Міжлітерна відстань сайту: слово вписуємо в його справжню ширину.
      ctx.scale(r.width / width, 1);
      ctx.fillText(word[0], 0, 0);
      ctx.restore();
    }
  }

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const ink: number[] = [];
  for (let i = 3; i < data.length; i += 4) if (data[i] > 128) ink.push((i - 3) / 4);
  if (!ink.length) return null;
  const points = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const at = ink[Math.floor(Math.random() * ink.length)];
    points[i * 2] = ((at % canvas.width) + Math.random()) / DENSITY;
    points[i * 2 + 1] = (Math.floor(at / canvas.width) + Math.random()) / DENSITY;
  }
  return points;
}
