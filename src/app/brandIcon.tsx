import { ImageResponse } from "next/og";

/**
 * Іконка сайту (вкладка браузера, закладки, головний екран телефона): знак «sd.» шрифтом
 * логотипа (Urbanist 600) білим на чорному, як у шапці. Малює `ImageResponse` під час збірки.
 * Кольори — значення токенів `accent` (тло) і `canvas` (знак): CSS-змінні сюди не доходять.
 */
const BACKGROUND = "#000000";
const MARK = "#ffffff";

/**
 * Шрифт для знака з Google Fonts лише на три потрібні символи. Якщо завантажити не вдалося
 * (немає мережі під час збірки), малюємо вбудованим шрифтом — збірка не падає.
 * `use cache`: шрифт вантажиться раз, під час збірки, тож іконки — статичні файли.
 */
async function loadUrbanist(): Promise<ArrayBuffer | null> {
  "use cache";
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Urbanist:wght@600&text=sd.")).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const font = await fetch(url);
    return font.ok ? await font.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Квадратна іконка розміром `size`; `rounded` — заокруглені кути (для вкладки; iPhone заокруглює сам). */
export async function brandIcon(size: number, rounded: boolean) {
  const font = await loadUrbanist();
  const fontSize = Math.round(size * 0.6);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: BACKGROUND,
          borderRadius: rounded ? size * 0.22 : 0,
          color: MARK,
          fontFamily: font ? "Urbanist" : undefined,
          fontWeight: 600,
          fontSize,
          letterSpacing: -0.04 * fontSize,
          // Знак нижчий за рядок: трохи піднімаємо, щоб він стояв по центру квадрата.
          paddingBottom: size * 0.06,
        }}
      >
        sd.
      </div>
    ),
    {
      width: size,
      height: size,
      fonts: font ? [{ name: "Urbanist", data: font, weight: 600, style: "normal" }] : undefined,
    },
  );
}
