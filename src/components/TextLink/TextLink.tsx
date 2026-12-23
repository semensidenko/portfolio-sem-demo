import type { AnchorHTMLAttributes, ReactNode } from "react";

export interface TextLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Текст посилання. Великими літерами його робить сам компонент. */
  children: ReactNode;
  /** Куди веде посилання (наприклад, `#works`). */
  href: string;
  /**
   * `md` — завжди 18px (`text-label`); `adaptive` — на вузькому телефоні (до 480px)
   * 15px (`text-compact`), ширше — 18px, як у старому макеті.
   */
  size?: "md" | "adaptive";
}

/**
 * Текстове посилання-дія: жирний текст великими літерами.
 * Лінія під текстом з'являється лише при наведенні чи фокусі: «малюється» зліва направо.
 * Приклад: «Дивитися роботи» на першому екрані.
 */
export function TextLink({ children, href, size = "md", className, ...rest }: TextLinkProps) {
  return (
    <a
      href={href}
      className={[
        `group inline-flex tap-target items-center pb-2 font-bold uppercase text-ink ${size === "adaptive" ? "text-compact phone:text-label" : "text-label"}`,
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {/* Лінія прив'язана до тексту, а не до краю посилання: поле натискання не менше 24px (tap-target), а лінія лишається під текстом. */}
      <span className="relative">
        {children}
        {/* Лінія з'являється лише при наведенні чи фокусі: малюється зліва направо, а з вимкненими анімаціями проявляється. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-2 h-0.5 origin-left motion-safe:scale-x-0 motion-reduce:opacity-0 bg-ink transition-transform duration-450 motion-safe:group-hover:scale-x-100 motion-safe:group-focus-visible:scale-x-100 motion-reduce:group-hover:opacity-100 motion-reduce:group-focus-visible:opacity-100"
        />
      </span>
    </a>
  );
}
