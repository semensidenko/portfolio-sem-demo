import { brandIcon } from "./brandIcon";

/** Іконка вкладки й закладок: знак «sd.» (див. brandIcon.tsx). Велика — браузер сам зменшує. */
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return brandIcon(size.width, true);
}
