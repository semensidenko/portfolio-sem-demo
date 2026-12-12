import type { Metadata } from "next";
import KeystaticApp from "./keystatic";

export const metadata: Metadata = {
  title: "Keystatic",
  robots: { index: false, follow: false },
};

/**
 * Окремий кореневий layout адмінки (/keystatic): на весь екран, без шапки, підвалу,
 * шрифтів і стилів сайту. Сайт має свій кореневий layout у (site)/[lang].
 */
export default function KeystaticLayout() {
  return (
    <html lang="en">
      <body>
        <KeystaticApp />
      </body>
    </html>
  );
}
