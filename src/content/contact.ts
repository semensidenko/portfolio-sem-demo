/**
 * Перевірка форми «Контакти». Один і той самий код працює в браузері (до надсилання)
 * і на сервері (у серверній функції), тому правила не розходяться.
 * Тут лише коди помилок; тексти помилок — у словниках мови (`contact.errors`).
 */

/** Найбільша довжина повідомлення, символів. */
export const MESSAGE_MAX = 1000;

export type ContactField = "name" | "email" | "message";

export type ContactErrorCode = "nameEmpty" | "emailEmpty" | "emailFormat" | "messageEmpty" | "messageTooLong";

export type ContactValues = Record<ContactField, string>;

export type ContactErrors = Partial<Record<ContactField, ContactErrorCode>>;

/**
 * Відповідь серверної функції. `attempt` росте з кожною відповіддю з помилками.
 * `failed` — поля правильні, але лист не надіслався (немає ключа, збій Resend).
 */
export interface ContactState {
  status: "idle" | "error" | "failed" | "success";
  values: ContactValues;
  errors: ContactErrors;
  attempt: number;
}

export const emptyContactValues: ContactValues = { name: "", email: "", message: "" };

export const initialContactState: ContactState = {
  status: "idle",
  values: emptyContactValues,
  errors: {},
  attempt: 0,
};

/** Порядок полів у формі: у такому ж порядку йдуть помилки у зведенні. */
export const contactFields: ContactField[] = ["name", "email", "message"];

/**
 * Вибір пакета у формі (необов'язковий): назва поля й варіанти. Картки «Пакетів» ведуть на
 * `#package-<варіант>`, і форма сама вмикає цей варіант.
 */
export const PACKAGE_FIELD = "package";
export const packageChoices = ["landing", "site", "unsure"] as const;
export type PackageChoice = (typeof packageChoices)[number];

/** Значення з форми або адреси — варіант пакета; усе інше — порожньо. */
export function toPackageChoice(value: string): PackageChoice | "" {
  return (packageChoices as readonly string[]).includes(value) ? (value as PackageChoice) : "";
}

/** Назва прихованого поля-пастки для ботів. Нейтральна, щоб браузер не заповнив її сам. */
export const TRAP_FIELD = "kp_check";

// Формат name@example.com: щось до «@», щось після і крапка з доменом, без пробілів.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Значення без пробілів на початку й у кінці. */
export function trimContactValues(values: ContactValues): ContactValues {
  return { name: values.name.trim(), email: values.email.trim(), message: values.message.trim() };
}

/** Перевіряє значення (уже без зайвих пробілів) і повертає помилки за полями. */
export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!values.name) errors.name = "nameEmpty";
  if (!values.email) errors.email = "emailEmpty";
  else if (!EMAIL.test(values.email)) errors.email = "emailFormat";
  if (!values.message) errors.message = "messageEmpty";
  else if (values.message.length > MESSAGE_MAX) errors.message = "messageTooLong";
  return errors;
}

export const hasErrors = (errors: ContactErrors) => Object.keys(errors).length > 0;
