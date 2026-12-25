/**
 * Спільний стан закріпленого «Процесу» на телефоні: назви кроків рухає ProcessMatter, а фігури й пил малює
 * ProcessStages, і в переході вони мають збігатися до пікселя.
 */
export interface ProcessScene {
  /** Зсув стрічки назв, px (пише ProcessMatter). */
  shift: number;
  /** Показаний етап, 0…4: дробовий, поки фігура перетікає (пише ProcessStages). −1 — фігур немає. */
  shown: number;
  /** Куди йде перехід: 1 — до наступного кроку, −1 — назад. */
  dir: 1 | -1;
}

const scenes = new WeakMap<Element, ProcessScene>();

/** Стан сцени для доріжки `[data-process-track]`. */
export function processScene(track: Element): ProcessScene {
  let scene = scenes.get(track);
  if (!scene) scenes.set(track, (scene = { shift: 0, shown: -1, dir: 1 }));
  return scene;
}
