import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../../keystatic.config";

/** Без цих змінних Keystatic у GitHub-режимі не може впустити в адмінку. */
const REQUIRED_ENV = [
  "KEYSTATIC_GITHUB_CLIENT_ID",
  "KEYSTATIC_GITHUB_CLIENT_SECRET",
  "KEYSTATIC_SECRET",
];

/**
 * API адмінки: у локальному режимі читає й записує файли проєкту, у GitHub-режимі — вхід через GitHub.
 *
 * Обробник створюємо під час запиту, а не при завантаженні файлу: у продакшені makeRouteHandler
 * без змінних кидає помилку, і через це падала б уся збірка. У dev без змінних його не зупиняємо:
 * саме тоді Keystatic показує екран створення GitHub App.
 */
async function handle(request: Request) {
  if (process.env.NODE_ENV === "production" && config.storage.kind === "github") {
    const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
    if (missing.length > 0) {
      return new Response(`Keystatic is not set up yet. Missing environment variables: ${missing.join(", ")}`, {
        status: 503,
      });
    }
  }

  return makeRouteHandler({ config }).POST(request);
}

export { handle as GET, handle as POST };
