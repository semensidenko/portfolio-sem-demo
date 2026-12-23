/**
 * Плюс для рядка, що розкривається; повернутий на 45° — хрестик «закрити». Колір — з тексту
 * (`currentColor`), розмір і поворот — класами ззовні. Декоративний: `aria-hidden`.
 */
export function PlusIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M11 3H13V11H21V13H13V21H11V13H3V11H11V3Z" />
    </svg>
  );
}
