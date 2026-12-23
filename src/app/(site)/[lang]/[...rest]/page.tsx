import { notFound } from "next/navigation";

/**
 * Усі адреси, для яких немає своєї сторінки: показує 404 сайту (`not-found.tsx`) з шапкою й підвалом.
 * Без цього файлу Next віддав би свою стандартну сторінку. Чекаємо результату, щоб відповідь мала код 404
 * (як у `work/[slug]`).
 */
export const ensureStatic = "navigation";
export const instant = false;

/** Next вимагає хоча б одну адресу для збірки. */
export const generateStaticParams = () => [{ rest: ["_"] }];

/** Помилка вже тут, щоб і заголовок вкладки взявся з `not-found.tsx`. */
export function generateMetadata(): never {
  notFound();
}

export default function UnknownPage() {
  notFound();
}
