"use client";

import { usePathname } from "next/navigation";
import { Button } from "../Button/Button";

/** Головна: `/` і `/en`; `/uk` — та сама українська головна під час збірки (див. src/proxy.ts). */
const isHome = (pathname: string | null) => /^\/(uk|en)?\/?$/.test(pathname ?? "");

/**
 * Кнопка запиту шапки (комп'ютер і мобільне меню). На головній веде на `homeHref` — до форми внизу,
 * туди ж, куди й така сама кнопка першого екрана; на інших сторінках — на `href`.
 */
export function HeaderCtaButton({ label, href, homeHref }: { label: string; href: string; homeHref?: string }) {
  const pathname = usePathname();
  return <Button href={homeHref && isHome(pathname) ? homeHref : href}>{label}</Button>;
}
