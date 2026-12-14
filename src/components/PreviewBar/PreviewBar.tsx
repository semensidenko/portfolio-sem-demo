import { uk } from "@/i18n/dictionaries/uk";

export interface PreviewBarProps {
  /** Що це за режим. */
  label?: string;
  /** Текст кнопки виходу. */
  exitLabel?: string;
}

/**
 * Плашка режиму превʼю: закріплена внизу екрана, поки видно чернетки. Кнопка вимикає режим
 * (`POST /api/preview/end`) і лишає на тій самій сторінці. Працює й без скриптів.
 */
export function PreviewBar({ label = uk.preview.label, exitLabel = uk.preview.exit }: PreviewBarProps) {
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-max items-center gap-4 rounded-tag border border-canvas bg-accent p-3 text-canvas desk:inset-x-7.5"
    >
      <p className="text-body">{label}</p>
      <form action="/api/preview/end" method="post" className="shrink-0">
        <button
          type="submit"
          className="tap-target cursor-pointer rounded-control bg-canvas px-4 py-3 text-label font-bold text-ink transition-colors duration-200 hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas motion-reduce:transition-none"
        >
          {exitLabel}
        </button>
      </form>
    </div>
  );
}
