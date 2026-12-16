import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Адреси мов: українська без префікса (`/`), англійська з `/en`.
 * Сторінки лежать у `app/(site)/[lang]`, тому адресу без префікса тихо підміняємо на `/uk/...`,
 * а пряму адресу `/uk/...` переадресовуємо на коротку, щоб у кожної сторінки була одна адреса.
 * Списки мов тут записано вручну: proxy не можна залежати від спільного коду сайту.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/en" || pathname.startsWith("/en/")) return;

  if (pathname === "/uk" || pathname.startsWith("/uk/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/uk${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Не чіпаємо службові файли Next.js, Storybook, адмінку Keystatic, іконки сайту (icon, apple-icon) і будь-які файли з розширенням.
  matcher: ["/((?!_next|storybook|keystatic|api|icon|apple-icon|.*\\..*).*)"],
};
