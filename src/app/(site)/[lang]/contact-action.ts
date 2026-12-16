"use server";

import { Resend } from "resend";
import { uk } from "@/i18n/dictionaries/uk";
import {
  PACKAGE_FIELD,
  TRAP_FIELD,
  hasErrors,
  trimContactValues,
  toPackageChoice,
  validateContact,
} from "@/content/contact";
import type { ContactState, ContactValues, PackageChoice } from "@/content/contact";

/** Від кого лист: тестова адреса Resend, доки не підключено власний домен. */
const FROM = "Портфоліо <onboarding@resend.dev>";
/** Куди приходять заявки, якщо змінну CONTACT_EMAIL не задано: пошта, на яку зареєстровано Resend. */
const DEFAULT_TO = "semensidenko1998@gmail.com";

/**
 * Надсилає заявку листом через Resend. Повертає true, якщо Resend прийняв лист.
 * Адреса отримувача — зі змінної CONTACT_EMAIL, а без неї — DEFAULT_TO (у тестовому режимі
 * Resend лист іде лише на пошту, на яку зареєстровано акаунт). Будь-який збій — немає ключа,
 * виняток чи `error` у відповіді — однаково дає false,
 * а сама помилка йде в console.error (термінал dev-сервера, логи Vercel). Ключ у лог не потрапляє.
 */
async function sendRequest(values: ContactValues, choice: PackageChoice | ""): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL || DEFAULT_TO;
  if (!apiKey) {
    console.error("[contact] Лист не надіслано: немає змінної RESEND_API_KEY.");
    return false;
  }

  try {
    // Клієнт створюємо тут, а не на рівні файлу: ключ читається під час запиту.
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      // «Відповісти» в пошті одразу пише відвідувачу.
      replyTo: values.email,
      subject: `Заявка з сайту від ${values.name}`,
      text: `Ім'я: ${values.name}\nПошта: ${values.email}\nПакет: ${choice ? uk.contact.package.options[choice] : "не вибрано"}\n\nПовідомлення:\n${values.message}`,
    });
    if (error) {
      console.error("[contact] Resend повернув помилку:", error.name, error.message);
      return false;
    }
    return true;
  } catch (exception) {
    console.error("[contact] Збій під час надсилання листа:", exception instanceof Error ? exception.message : exception);
    return false;
  }
}

/**
 * Серверна функція форми «Контакти». Повторює перевірки з браузера (людина могла
 * вимкнути JavaScript або надіслати запит напряму) і повертає введені значення разом
 * із помилками, щоб форма їх не втратила. Якщо все правильно — надсилає лист через Resend;
 * якщо лист не пішов — статус `failed`, форма лишається з усім введеним.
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

  const sent = await sendRequest(values, toPackageChoice(text(PACKAGE_FIELD)));
  if (!sent) {
    return { status: "failed", values, errors: {}, attempt: prev.attempt };
  }

  return { status: "success", values, errors: {}, attempt: prev.attempt };
}
