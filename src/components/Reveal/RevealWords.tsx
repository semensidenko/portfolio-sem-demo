import type { CSSProperties, ReactNode } from "react";

export interface RevealWordsProps {
  /** Текст заголовка. Переноси рядків (`\n`) зберігаються, якщо в заголовка `whitespace-pre-line`. */
  text: string;
  /** Що читає скрінрідер, якщо не сам `text` (наприклад, без декоративних знаків). */
  srText?: string;
  /** Заголовок першого екрана: виходить разом із ним (PageEnter), а не при прокрутці. */
  enter?: boolean;
  /** Своє відображення окремого слова (наприклад, «→» стає іконкою). Без нього — саме слово. */
  renderWord?: (word: string) => ReactNode;
}

/**
 * Заголовок, що з'являється по словах при прокрутці (ScrollReveal, `data-reveal="words"`).
 * Ставиться всередину заголовка: `<h2><RevealWords text={title} /></h2>`. Скрінрідер читає
 * цілий текст (`sr-only`), а слова окремими блоками для нього сховано.
 */
export function RevealWords({ text, srText = text, enter = false, renderWord }: RevealWordsProps) {
  let index = 0;
  return (
    <>
      <span className="sr-only">{srText}</span>
      <span aria-hidden="true" {...(enter ? { "data-enter": "title" } : { "data-reveal": "words" })}>
        {/* Нерозривний пробіл слів не ділить: «на ваш» — один блок, інакше рядок розірвався б між ними. */}
        {text.split(/([^\S\u00a0]+)/).map((part, i) =>
          part === "" || /^\s+$/.test(part) ? (
            part
          ) : (
            <span key={i} data-word className="inline-block" style={{ "--word": index++ } as CSSProperties}>
              {renderWord ? renderWord(part) : part}
            </span>
          ),
        )}
      </span>
    </>
  );
}
