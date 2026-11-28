import { useId } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

interface FormFieldCommonProps {
  /** Підпис над полем. Обов'язковий: поле без підпису не зрозуміле ні людині, ні скрінрідеру. */
  label: string;
  /**
   * id самого поля (`<input>` чи `<textarea>`). Потрібен, щоб посилання зі зведення помилок
   * над формою (`href="#contact-email"`) переводило фокус на поле. Без нього id створюється сам.
   */
  id?: string;
  /** Початкове значення. Непорожнє значення — стан «заповнене». */
  defaultValue?: string;
  /** Підказка всередині порожнього поля. Не замінює підпис. */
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
  /** Висота поля в рядках. Людина може розтягнути поле вниз. */
  rows?: number;
}

export type FormFieldProps = FormFieldInputProps | FormFieldTextareaProps;

const fieldBase =
  "w-full border px-6 py-3 text-body placeholder:text-ink-muted transition-colors motion-reduce:transition-none focus:outline-2 focus:outline-offset-2";

// Однорядкове поле — таблетка. Багаторядкове з такими кутами виглядало б як капсула,
// тому в нього заокруглення плашки (`rounded-tag`) і розтягування лише вниз.
const shapes = {
  input: "rounded-control",
  textarea: "resize-y rounded-tag",
};

const fieldStates = {
  default: "border-ink-muted bg-canvas text-ink hover:border-ink focus:outline-accent",
  error: "border-danger bg-canvas text-ink focus:outline-danger",
  disabled: "cursor-not-allowed border-line bg-surface text-ink-muted",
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
 * Поле форми з підписом над ним. Для форми запиту на проєкт: ім'я, контакт (однорядкове)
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
  const shared = {
    id: fieldId,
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
      className={`${fieldBase} ${shapes.textarea} ${fieldStates[state]}`}
    />
  ) : (
    <input
      {...(rest as InputHTMLAttributes<HTMLInputElement>)}
      {...shared}
      type={props.type ?? "text"}
      className={`${fieldBase} ${shapes.input} ${fieldStates[state]}`}
    />
  );

  return (
    <div className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}>
      <label htmlFor={fieldId} className={`text-body ${disabled ? "text-ink-muted" : "text-ink"}`}>
        {label}
      </label>
      {field}
      {showErrorMessage && (
        <p id={errorId} className="flex items-center gap-2 text-caption text-danger">
          <ErrorIcon />
          <span>
            <span className="sr-only">{errorPrefix} </span>
            {errorMessage}
          </span>
        </p>
      )}
      {showHint && (
        <p id={hintId} className="text-caption text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
