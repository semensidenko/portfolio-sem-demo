"use server";

import {
  TRAP_FIELD,
  hasErrors,
  trimContactValues,
  validateContact,
} from "@/content/contact";
import type { ContactState } from "@/content/contact";

/**
 * Серверна функція форми «Контакти». Повторює перевірки з браузера (людина могла
 * вимкнути JavaScript або надіслати запит напряму) і повертає введені значення разом
 * із помилками, щоб форма їх не втратила.
 * Лист поки не надсилається: це наступний крок.
 */
export async function submitContact(prev: ContactState, formData: FormData): Promise<ContactState> {
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  // Поле-пастку бачать лише боти. Якщо воно заповнене — відповідаємо як на успіх і нічого не робимо.
  if (text(TRAP_FIELD).trim()) {
    return { ...prev, status: "success", errors: {} };
  }

  const values = trimContactValues({ name: text("name"), email: text("email"), message: text("message") });
  const errors = validateContact(values);

  if (hasErrors(errors)) {
    return { status: "error", values, errors, attempt: prev.attempt + 1 };
  }

  // Тут з'явиться надсилання листа.
  return { status: "success", values, errors: {}, attempt: prev.attempt };
}
