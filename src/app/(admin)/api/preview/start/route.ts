import { cookies, draftMode } from "next/headers";
import type { NextRequest } from "next/server";
import { PREVIEW_BRANCH_COOKIE, PREVIEW_TOKEN_COOKIE } from "@/content/preview";
import keystaticConfig from "../../../../../../keystatic.config";

/** Куди можна перейти: лише «Роботи» й сторінки кейсів цього сайту. */
const PREVIEW_PATH = /^\/(en\/)?work(\/[a-z0-9-]+)?$/;

const refuse = (message: string, status: number) =>
  new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

/** Чи може власник токена змінювати репозиторій: чернетки бачить лише той, хто їх редагує. */
async function canEdit(repo: string, token: string) {
  const response = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (!response.ok) return false;
  const { permissions } = (await response.json()) as { permissions?: { push?: boolean } };
  return permissions?.push === true;
}

/** Вмикає превʼю чернеток. Сюди веде кнопка Preview в адмінці (`previewUrl` у keystatic.config.ts). */
export async function GET(request: NextRequest) {
  const to = request.nextUrl.searchParams.get("to") ?? "";
  const branch = request.nextUrl.searchParams.get("branch") ?? "";
  if (!PREVIEW_PATH.test(to)) return refuse("Превʼю: невідома адреса сторінки.", 400);

  const { storage } = keystaticConfig;
  if (storage.kind === "github") {
    if (!/^[\w./-]+$/.test(branch)) return refuse("Превʼю: невідома гілка.", 400);
    const jar = await cookies();
    const token = jar.get(PREVIEW_TOKEN_COOKIE)?.value;
    if (!token || !(await canEdit(storage.repo as string, token))) {
      return refuse("Превʼю бачить лише власник сайту. Увійдіть в адмінку /keystatic і натисніть Preview ще раз.", 401);
    }
    jar.set(PREVIEW_BRANCH_COOKIE, branch, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  (await draftMode()).enable();
  return new Response(null, { status: 307, headers: { Location: to, "Cache-Control": "no-store" } });
}
