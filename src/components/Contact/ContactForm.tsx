"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import {
  PACKAGE_FIELD,
  TRAP_FIELD,
  contactFields,
  emptyContactValues,
  hasErrors,
  initialContactState,
  packageChoices,
  toPackageChoice,
  trimContactValues,
  validateContact,
} from "@/content/contact";
import type {
  ContactErrors,
  ContactField,
  ContactState,
  ContactValues,
  PackageChoice,
} from "@/content/contact";
import { uk } from "@/i18n/dictionaries/uk";
import { Button } from "../Button/Button";
import { FormField } from "../FormField/FormField";

/** Тексти форми — розділ `contact` словника мови. */
export type ContactTexts = typeof uk.contact;

/** Серверна функція форми (на сайті — `submitContact`, в історії Storybook — імітація). */
export type ContactAction = (
  prev: ContactState,
  formData: FormData,
) => Promise<ContactState>;

export interface ContactFormProps {
  texts?: ContactTexts;
  action: ContactAction;
  /** Адреса політики конфіденційності потрібною мовою (`/privacy` або `/en/privacy`). */
  privacyHref?: string;
}

/** id полів: на них ведуть посилання зі зведення помилок. */
const fieldIds: Record<ContactField, string> = {
  name: "contact-name",
  email: "contact-email",
  message: "contact-message",
};

/**
 * Форма заявки. Помилки не показуються, поки людина друкує; після натискання кнопки
 * над формою з'являється зведення помилок (на нього переходить фокус), а біля полів —
 * ті самі тексти. Ті самі перевірки повторює сервер. Після успіху форма зникає,
 * а в області `role="status"` з'являється повідомлення. Якщо лист не надіслався,
 * у тій самій області над формою — повідомлення про збій, введене лишається.
 */
export function ContactForm({ texts = uk.contact, action, privacyHref = "/privacy" }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    initialContactState,
  );
  // Поля керовані: React після виклику action скидає некеровані поля, а введене стирати не можна.
  const [values, setValues] = useState<ContactValues>(emptyContactValues);
  // Помилки з перевірки в браузері. null — браузер не знайшов помилок, показуємо відповідь сервера.
  const [clientErrors, setClientErrors] = useState<ContactErrors | null>(null);
  // Лічильник «показати зведення»: після кожної невдалої спроби фокус переходить на зведення.
  const [focusSummary, setFocusSummary] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  // Заявка вже пішла, відповіді ще немає. На відміну від `pending`, ref змінюється одразу,
  // без перемальовування, тож швидкий подвійний клік не встигне надіслати заявку двічі.
  const sendingRef = useRef(false);
  // Вибраний пакет (необов'язково). Картка «Пакетів» веде на #package-<варіант> — вмикаємо його.
  const [choice, setChoice] = useState<PackageChoice | "">("");

  useEffect(() => {
    /** Прибирає #package-… з адреси: інакше після оновлення сторінка сама стрибала б до форми й вибирала пакет. */
    const forget = () => window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    const fromHash = () => {
      const picked = toPackageChoice(window.location.hash.replace(/^#package-/, ""));
      if (!picked) return;
      setChoice(picked);
      // Браузер прокрутив до самого варіанта, і заголовок блоку сховався під шапкою: показуємо блок цілим.
      document.getElementById(`package-${picked}`)?.closest("section")?.scrollIntoView();
      forget();
    };
    // Вибираємо лише за дотиком до картки, а не за адресою, з якою сторінку відкрили чи оновили.
    if (toPackageChoice(window.location.hash.replace(/^#package-/, ""))) {
      forget();
      // Браузер уже прокрутив до форми за якорем: повертаємо на початок. Після оновлення він сам відновлює місце.
      const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      if (entry?.type === "navigate") window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const errors: ContactErrors =
    clientErrors ?? (state.status === "error" ? state.errors : {});
  const succeeded = state.status === "success";
  // Лист не пішов: форма лишається з усім введеним, над нею — повідомлення про збій.
  // Ховаємо його, поки йде нова спроба або браузер знайшов помилки в полях.
  const failed = state.status === "failed" && !pending && clientErrors === null;

  // Відповідь сервера з помилками теж переводить фокус на зведення.
  useEffect(() => {
    if (state.attempt > 0) summaryRef.current?.focus();
  }, [state.attempt]);

  useEffect(() => {
    if (focusSummary > 0) summaryRef.current?.focus();
  }, [focusSummary]);

  // Сервер відповів (успіх, помилки чи збій) — можна надсилати знову.
  useEffect(() => {
    sendingRef.current = false;
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Повторне натискання під час надсилання нічого не надсилає.
    if (pending || sendingRef.current) {
      event.preventDefault();
      return;
    }
    const found = validateContact(trimContactValues(values));
    if (hasErrors(found)) {
      event.preventDefault();
      setClientErrors(found);
      setFocusSummary((n) => n + 1);
      return;
    }
    setClientErrors(null);
    sendingRef.current = true;
  }

  function update(field: ContactField, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
  }

  // Посилання зі зведення переводить фокус прямо в поле, а не лише прокручує до нього.
  function goToField(
    event: MouseEvent<HTMLAnchorElement>,
    field: ContactField,
  ) {
    const target = document.getElementById(fieldIds[field]);
    if (!target) return;
    event.preventDefault();
    target.focus();
    target.scrollIntoView({ block: "center" });
  }

  const listed = contactFields.filter((field) => errors[field]);

  return (
    // Стан форми для літачка з пилу (ContactFigure): після надсилання він відлітає.
    <div className="flex flex-col gap-6" data-contact-state={succeeded ? "sent" : pending ? "sending" : "idle"}>
      {/* Область для повідомлень є на сторінці завжди; текст з'являється після надсилання. */}
      <div role="status" className="text-lead text-ink">
        {succeeded ? texts.success : null}
        {failed ? (
          <p className="rounded-tag border border-danger p-6 text-body text-danger">
            {texts.sendFailed}
          </p>
        ) : null}
      </div>

      {!succeeded && (
        <form
          action={formAction}
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-6"
        >
          {listed.length > 0 && (
            <div
              ref={summaryRef}
              tabIndex={-1}
              aria-labelledby="contact-summary-title"
              className="flex flex-col gap-3 rounded-tag border border-danger p-6 focus:outline-2 focus:outline-offset-2 focus:outline-danger"
            >
              <h3
                id="contact-summary-title"
                className="text-body font-bold text-ink"
              >
                {texts.summaryTitle}
              </h3>
              <ul className="flex flex-col gap-2">
                {listed.map((field) => (
                  <li key={field}>
                    <a
                      href={`#${fieldIds[field]}`}
                      onClick={(event) => goToField(event, field)}
                      className="text-body text-danger underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
                    >
                      {texts.errors[errors[field]!]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/*
            Вибір пакета: звичайні радіокнопки (стрілки, Tab, скрінрідер), намальовані таблетками.
            На підписі — id `package-<варіант>`: туди ведуть картки «Пакетів».
          */}
          <fieldset data-reveal="up" className="flex flex-col gap-3">
            <legend className="mb-3 text-body text-ink">{texts.package.legend}</legend>
            <div className="flex flex-wrap gap-3">
              {packageChoices.map((option) => (
                <label
                  key={option}
                  id={`package-${option}`}
                  className="tap-target scroll-mt-header cursor-pointer rounded-control border border-ink-muted px-6 py-3 text-body text-ink transition-colors duration-300 hover:border-ink not-has-checked:hover:bg-ink/5 not-has-checked:active:bg-ink/10 has-checked:border-accent has-checked:bg-accent has-checked:text-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio"
                    name={PACKAGE_FIELD}
                    value={option}
                    checked={choice === option}
                    onChange={() => setChoice(option)}
                    className="sr-only"
                  />
                  {texts.package.options[option]}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Кожне поле — велике слово на своїй лінії; виходять по черзі. */}
          <div className="flex flex-col">
            <div data-reveal="up">
              <FormField
                id={fieldIds.name}
                name="name"
                label={texts.fields.name}
                autoComplete="name"
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                error={Boolean(errors.name)}
                errorMessage={errors.name && texts.errors[errors.name]}
                errorPrefix={texts.errorPrefix}
              />
            </div>
            <div data-reveal="up">
              <FormField
                id={fieldIds.email}
                name="email"
                type="email"
                label={texts.fields.email}
                autoComplete="email"
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
                error={Boolean(errors.email)}
                errorMessage={errors.email && texts.errors[errors.email]}
                errorPrefix={texts.errorPrefix}
              />
            </div>
            <div data-reveal="up">
              <FormField
                id={fieldIds.message}
                name="message"
                multiline
                rows={4}
                label={texts.fields.message}
                hint={texts.messageHint}
                value={values.message}
                onChange={(e) => update("message", e.target.value)}
                error={Boolean(errors.message)}
                errorMessage={errors.message && texts.errors[errors.message]}
                errorPrefix={texts.errorPrefix}
              />
            </div>
          </div>

          {/* Пастка для ботів: не видно на екрані, немає в порядку Tab, приховано від скрінрідерів. */}
          <div aria-hidden="true" className="sr-only">
            <label htmlFor="contact-trap">{texts.trap}</label>
            <input
              id="contact-trap"
              name={TRAP_FIELD}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              defaultValue=""
            />
          </div>

          {/* Кнопка праворуч, рядок про зобов'язання ліворуч (на телефоні — під кнопкою). */}
          <div data-reveal="up" className="flex flex-col items-start gap-4 desk:flex-row-reverse desk:items-center desk:justify-between">
            <Button type="submit" size="xl" disabled={pending}>
              {pending ? texts.sending : texts.submit}
            </Button>
            {/* Коли чекати відповіді — першим рядком, темнішим; під ним — рядок про зобов'язання й дані. */}
            <div className="flex flex-col gap-2">
              <p className="text-body text-ink">{texts.replyTime}</p>
              <p className="text-body text-ink-muted">{texts.note}</p>
              <p className="text-body text-ink-muted">
                {texts.privacyLead}{" "}
                <a
                  href={privacyHref}
                  className="text-ink underline underline-offset-4 transition-colors duration-200 hover:decoration-transparent active:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {texts.privacyLink}
                </a>
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
