import { brandIcon } from "./brandIcon";

/** Іконка для головного екрана iPhone і iPad (180×180, без заокруглення: система заокруглює сама). */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return brandIcon(size.width, false);
}
