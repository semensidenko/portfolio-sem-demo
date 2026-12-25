"use client";

import { useState } from "react";

export interface CopyEmailProps {
  /** Адреса пошти. */
  email: string;
  /** Підпис над адресою (підказує, що клік копіює). */
  label: string;
  /** Що показати на місці підпису після копіювання. */
  copied: string;
}

/**
 * Пошта в підвалі: клік копіює адресу, підпис над нею на 1,6 с змінюється на «Скопійовано ✓».
 * Підпис — у `aria-live`, тож скрінрідер почує, що адресу скопійовано. Поруч — звичайне посилання
 * `mailto:` (на випадок, якщо копіювання недоступне).
 */
export function CopyEmail({ email, label, copied }: CopyEmailProps) {
  const [done, setDone] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setDone(true);
      window.setTimeout(() => setDone(false), 1600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div className="flex flex-col items-start gap-4">
      <p aria-live="polite" className="text-caption text-line uppercase">
        {done ? copied : label}
      </p>
      <button
        type="button"
        onClick={copy}
        className="tap-target cursor-pointer text-left text-lead font-bold text-canvas phone:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas"
      >
        {/* На дуже вузькому екрані адреса переноситься перед «@», а не обрізається краєм. */}
        {email.split("@")[0]}
        <wbr />
        {email.slice(email.indexOf("@"))}
      </button>
    </div>
  );
}
