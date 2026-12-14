import { cookies, draftMode } from "next/headers";
import { PREVIEW_BRANCH_COOKIE } from "@/content/preview";

/** Вимикає превʼю (кнопка «Вийти з превʼю») і повертає на ту саму сторінку: чернетка після цього — «не знайдено». */
export async function POST(request: Request) {
  (await draftMode()).disable();
  (await cookies()).delete(PREVIEW_BRANCH_COOKIE);

  const referer = request.headers.get("referer");
  const back = referer && URL.canParse(referer) ? new URL(referer).pathname : "/work";
  // «//сайт» браузер прочитав би як чужу адресу.
  const location = back.startsWith("//") ? "/work" : back;
  return new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store" } });
}
