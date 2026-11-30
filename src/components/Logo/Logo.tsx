export interface LogoProps {
  /** Ім'я для скрінрідера: видимий знак «sd.» сам по собі нічого не каже. */
  name?: string;
  /** `full` — знак «sd.» і підпис «SIDENKO · DESIGN» поруч в один рядок; `mark` — лише знак (фавікон, вузькі місця). */
  variant?: "full" | "mark";
  className?: string;
}

/**
 * Логотип сайту: знак «sd.» шрифтом великого слова «design.» (`font-display`, `text-logo`)
 * і дрібний підпис «SIDENKO · DESIGN» (`text-caption`) поруч, в один рядок по базовій лінії. Колір — від батьківського тексту,
 * тож на темному тлі логотип світлий. Видима частина прихована від скрінрідера, замість неї — `name`.
 */
export function Logo({ name = "Семен Сіденко", variant = "full", className }: LogoProps) {
  return (
    <span className={["inline-flex items-baseline gap-2", className].filter(Boolean).join(" ")}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="font-display text-logo">
        sd.
      </span>
      {variant === "full" && (
        <span aria-hidden="true" className="text-caption uppercase">
          Sidenko · Design
        </span>
      )}
    </span>
  );
}
