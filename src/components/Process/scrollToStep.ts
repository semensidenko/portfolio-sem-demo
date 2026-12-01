/**
 * Плавно прокручує до кроку `index` блоку «Процес». Блок закріплений (доріжка
 * `[data-process-track]` вища за блок) — прокручує доріжку до частки цього кроку; ні
 * (вузький екран, вимкнені анімації) — ставить крок посередині екрана.
 */
export function scrollToStep(from: Element, index: number) {
  const section = from.closest("section");
  const track = from.closest<HTMLElement>("[data-process-track]");
  const steps = section ? [...section.querySelectorAll("li")] : [];
  if (!section || !steps.length) return;
  const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const run = track ? track.offsetHeight - section.offsetHeight : 0;
  if (track && run > 1) {
    const pinTop = parseFloat(getComputedStyle(section).top) || 0;
    const start = track.getBoundingClientRect().top + window.scrollY - pinTop;
    window.scrollTo({ top: start + (index / Math.max(1, steps.length - 1)) * run, behavior });
    return;
  }
  const box = steps[index]?.getBoundingClientRect();
  if (box) window.scrollBy({ top: box.top + box.height / 2 - window.innerHeight / 2, behavior });
}
