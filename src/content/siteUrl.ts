/**
 * Жива адреса сайту: потрібна повною месенджерам (картинка для шерингу) і Google (sitemap, robots).
 * На Vercel береться основний домен проєкту сама, тож після підключення свого домену міняти нічого не треба.
 */
export const siteUrl = new URL(
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
);
