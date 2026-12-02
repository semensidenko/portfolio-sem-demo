/**
 * Знак Telegram — паперовий літачок, у стилі ArrowIcon: суцільна заливка кольором тексту
 * (`currentColor`), поле 24×24, розмір задається класами ззовні (`size-5`).
 * Декоративна: `aria-hidden` (назву каналу дає текст посилання).
 */
export function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M2.6 11.2 20.6 4.3c.9-.34 1.7.24 1.42 1.6l-3.07 14.47c-.23 1.03-.85 1.29-1.71.8l-4.72-3.48-2.28 2.2c-.25.25-.46.46-.95.46l.34-4.82 8.77-7.92c.38-.34-.08-.53-.59-.19L7.06 14.25l-4.67-1.46c-1.01-.32-1.03-1.01.21-1.59Z" />
    </svg>
  );
}
