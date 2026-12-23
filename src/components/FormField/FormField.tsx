import { useId } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

interface FormFieldCommonProps {
  /** Назва поля: велике слово, що піднімається над відповіддю. Обов'язковий: поле без підпису не зрозуміле ні людині, ні скрінрідеру. */
  label: string;
  /**
   * id самого поля (`<input>` чи `<textarea>`). Потрібен, щоб посилання зі зведення помилок
   * над формою (`href="#contact-email"`) переводило фокус на поле. Без нього id створюється сам.
   */
  id?: string;
  /** Початкове значення. Непорожнє значення — стан «заповнене». */
  defaultValue?: string;
  /** Приклад відповіді: видно в порожньому активному полі, коли назва вже піднялася. */
  placeholder?: string;
  /** Поле з помилкою: межа й текст під полем кольору `danger`, іконка помилки. */
  error?: boolean;
  /** Текст помилки під полем. Показується лише разом з `error`. */
  errorMessage?: string;
  /**
   * Візуально прихований префікс перед текстом помилки: скрінрідер читає «Помилка: …»,
   * а на екрані видно лише іконку й текст. Англійською — `"Error:"`.
   */
  errorPrefix?: string;
  /**
   * Підказка під полем (наприклад, «До 1000 символів»). Поки в полі є помилка,
   * замість підказки показується текст помилки.
   */
  hint?: string;
  /** Поле недоступне: сіре, не редагується, не потрапляє у фокус. */
  disabled?: boolean;
}

/** Однорядкове поле (`<input>`). */
export interface FormFieldInputProps
  extends FormFieldCommonProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, keyof FormFieldCommonProps | "children" | "size"> {
  /** Багаторядкове поле замість однорядкового. */
  multiline?: false;
  /** Тип поля: `text`, `email`, `tel` тощо. */
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
}

/** Багаторядкове поле (`<textarea>`) для повідомлення. */
export interface FormFieldTextareaProps
  extends FormFieldCommonProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, keyof FormFieldCommonProps | "children"> {
  /** Багаторядкове поле замість однорядкового. */
  multiline: true;
  /** Висота поля в рядках. Поле саме росте разом із текстом. */
  rows?: number;
}

export type FormFieldProps = FormFieldInputProps | FormFieldTextareaProps;

/*
 * Назва поля стоїть у ньому великим словом, на місці відповіді. Коли поле активне або заповнене, вона
 * зменшується до розміру text-body і піднімається над відповіддю (лише transform). Стан знає CSS:
 * порожнє поле має `:placeholder-shown`, тому placeholder є завжди (хоча б пробіл).
 */
const labelBase =
  "pointer-events-none absolute left-0 top-8 origin-top-left text-step leading-tight transition duration-450 ease-soft";
const labelUp =
  "-translate-y-6 scale-75 desk:scale-43 peer-placeholder-shown:peer-not-focus:translate-y-0 peer-placeholder-shown:peer-not-focus:scale-100";

const fieldBase =
  "peer block w-full bg-transparent pt-8 pb-4 leading-tight autofill-clear placeholder:text-ink-muted placeholder:opacity-0 focus:outline-hidden focus:placeholder:opacity-100 disabled:cursor-not-allowed disabled:text-ink-muted";

const fieldText = {
  // На телефоні відповідь трохи дрібніша за слово: довга пошта вміщується в рядок.
  input: "text-lead font-bold desk:text-step",
  // Повідомлення довше за ім'я, тож відповідь дрібніша за слово; поле росте разом із текстом.
  textarea: "field-sizing-content min-h-32 resize-none text-lead desk:text-heading desk:font-medium",
};

const lineColors = {
  default: { still: "border-ink-muted hover:border-ink", active: "bg-accent" },
  error: { still: "border-danger", active: "bg-danger" },
  disabled: { still: "border-line", active: "bg-line" },
};
/** Пропси самого компонента: у `<input>` і `<textarea>` вони не передаються напряму. */
const OWN_PROPS = new Set([
  "label",
  "error",
  "errorMessage",
  "errorPrefix",
  "hint",
  "disabled",
  "id",
  "className",
  "aria-describedby",
  "multiline",
  "type",
  "rows",
  "placeholder",
]);

function ErrorIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-4 shrink-0">
      <path
        fillRule="evenodd"
        d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm-.75 3.5h1.5v5.5h-1.5V3.5Zm0 7h1.5V12h-1.5v-1.5Z"
      />
    </svg>
  );
}

/**
 * Поле форми: велике слово на лінії, яке стає відповіддю. Для форми запиту на проєкт: ім'я, контакт (однорядкове)
 * і повідомлення (`multiline`). Помилка показується під полем іконкою й текстом,
 * для скрінрідера — з прихованим префіксом «Помилка:».
 */
export function FormField(props: FormFieldProps) {
  const {
    label,
    error = false,
    errorMessage,
    errorPrefix = "Помилка:",
    hint,
    disabled = false,
    id,
    className,
    "aria-describedby": describedBy,
  } = props;

  const autoId = useId();
  const fieldId = id ?? `${autoId}-field`;
  const errorId = `${fieldId}-error`;
  const showError = error && !disabled;
  const showErrorMessage = showError && Boolean(errorMessage);
  const hintId = `${fieldId}-hint`;
  const showHint = !showErrorMessage && Boolean(hint);

  const ariaDescribedBy =
    [describedBy, showErrorMessage ? errorId : undefined, showHint ? hintId : undefined].filter(Boolean).join(" ") || undefined;

  const state = disabled ? "disabled" : showError ? "error" : "default";
  const valueColor = disabled ? "text-ink-muted" : "text-ink";
  const shared = {
    id: fieldId,
    placeholder: props.placeholder || " ",
    disabled,
    "aria-invalid": showError || undefined,
    "aria-describedby": ariaDescribedBy,
  };

  // Усе, що не належить самому компоненту (name, required, autoComplete, onChange, defaultValue…),
  // передається в поле як є.
  const rest = Object.fromEntries(Object.entries(props).filter(([key]) => !OWN_PROPS.has(key)));
  const field = props.multiline ? (
    <textarea
      {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
      {...shared}
      rows={props.rows ?? 4}
      className={`${fieldBase} ${fieldText.textarea} ${valueColor}`}
    />
  ) : (
    <input
      {...(rest as InputHTMLAttributes<HTMLInputElement>)}
      {...shared}
      type={props.type ?? "text"}
      className={`${fieldBase} ${fieldText.input} ${valueColor}`}
    />
  );

  return (
    <div className={["group/field relative border-b transition-colors duration-200", lineColors[state].still, className].filter(Boolean).join(" ")}>
      {/* Лінія під активним полем темніє зліва направо, як лінії сайту. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -bottom-0.5 h-0.5 origin-left motion-safe:scale-x-0 motion-reduce:opacity-0 transition-transform duration-450 ease-soft motion-safe:group-focus-within/field:scale-x-100 motion-reduce:group-focus-within/field:opacity-100 ${lineColors[state].active}`}
      />
      {/* Поле в розмітці перед підписом: підпис стежить за його станом (peer). */}
      {field}
      <label htmlFor={fieldId} className={`${labelBase} ${labelUp} text-ink-muted`}>
        {label}
      </label>
      {showErrorMessage && (
        <p id={errorId} className="flex items-center gap-2 pb-4 text-caption text-danger">
          <ErrorIcon />
          <span>
            <span className="sr-only">{errorPrefix} </span>
            {errorMessage}
          </span>
        </p>
      )}
      {showHint && (
        <p id={hintId} className="pb-4 text-caption text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
