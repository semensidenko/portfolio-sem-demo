import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Єдине місце, де налаштовано GSAP. Компоненти беруть усе звідси, а не з пакета `gsap` напряму:
 *
 *   import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
 *
 * Сам файл нічого не анімує: анімація живе в компоненті, якого вона стосується, у хуку `useGSAP`.
 */

// На сервері анімацій немає: плагіни й криві потрібні лише браузеру.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);

  // Ті самі криві, що й токени --ease-* у globals.css. Змінюєте там — змініть і тут.
  CustomEase.create("spring", "0.6,-0.3,0.25,1.3");
  CustomEase.create("soft", "0.2,0.7,0.2,1");
  CustomEase.create("glide", "0.65,0,0.35,1");
}

/** Умова для `gsap.matchMedia()`: зсуви, масштаб і розкриття — лише якщо в системі не вимкнено анімації. Проявлення (`autoAlpha`) можна й без неї. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, useGSAP };
