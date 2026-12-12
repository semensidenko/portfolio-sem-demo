/**
 * Адмінку цілком малює KeystaticApp у layout (клієнтський застосунок), сторінка нічого не показує.
 * Тому перевірка миттєвих переходів Next тут не потрібна: інакше в dev-режимі вона падає з помилкою.
 */
export const instant = false;

export default function Page() {
  return null;
}
