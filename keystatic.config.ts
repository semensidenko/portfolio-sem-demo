import { collection, config, fields } from "@keystatic/core";

/**
 * Keystatic: адмінка кейсів на /keystatic.
 * - Живий сайт: GitHub-режим, кожне збереження — коміт у репозиторій, одразу в main (гілка за замовчуванням).
 * - Локально (npm run dev): локальний режим, зміни пишуться у файли проєкту, у Git їх комітимо самі.
 *   З NEXT_PUBLIC_KEYSTATIC_GITHUB=1 і локально вмикається GitHub-режим (щоб створити GitHub App).
 *
 * Картинки кейсу — у public/images/work/<slug>/: теку з slug кейсу Keystatic додає сам.
 */
const workImages = {
  directory: "public/images/work",
  publicPath: "/images/work/",
};

// Конфіг працює і в браузері, тому обидві змінні читаємо напряму: Next підставляє їх під час збірки.
const useGitHub =
  process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB === "1";

export default config({
  storage: useGitHub
    ? { kind: "github", repo: "semensidenko/portfolio-sem-demo" }
    : { kind: "local" },
  ui: {
    brand: { name: "Sidenko Design" },
  },
  collections: {
    work: collection({
      label: "Work",
      path: "src/content/work/*",
      slugField: "slug",
      // Текст кейсу — у самому файлі .mdoc, решта полів — у його шапці (frontmatter).
      format: { contentField: "content" },
      // Документ по центру, решта полів збоку.
      entryLayout: "content",
      columns: ["title", "order", "draft"],
      // Кнопка Preview в адмінці: показує й чернетку, ще до публікації.
      previewUrl: "/api/preview/start?branch={branch}&to=/work/{slug}",
      schema: {
        title: fields.text({
          label: "Title",
          description: "The project name as it appears on the site, e.g. “Nordic Frame”.",
          validation: { isRequired: true },
        }),
        slug: fields.text({
          label: "Page address (slug)",
          description:
            "The last part of the case page address, e.g. “nordic-frame”. Use only lowercase English letters, numbers and hyphens — no spaces.",
          validation: {
            isRequired: true,
            pattern: {
              regex: /^[a-z0-9-]+$/,
              message: "Use only lowercase English letters (a–z), numbers (0–9) and hyphens (-).",
            },
          },
        }),
        role: fields.text({
          label: "Role",
          description: "What you did on this project, e.g. “UI/UX designer”.",
          validation: { isRequired: true },
        }),
        year: fields.integer({
          label: "Year",
          description: "The year the project was finished, four digits, e.g. 2026.",
          validation: { isRequired: true, min: 2000, max: 2100 },
        }),
        tags: fields.array(fields.text({ label: "Tag", validation: { isRequired: true } }), {
          label: "Tags",
          description: "Two to four short words about the project, e.g. “Landing page”, “Branding”. Click Add for each tag.",
          itemLabel: (props) => props.value,
        }),
        format: fields.text({
          label: "Format",
          description: "What kind of work this is, e.g. “Website” or “Landing page”.",
        }),
        sphere: fields.text({
          label: "Industry",
          description: "The client’s field, e.g. “Real estate” or “Automotive”.",
        }),
        summary: fields.text({
          label: "Short description",
          description: "One or two sentences about the project and what you did. Shown in lists and previews.",
          multiline: true,
        }),
        cover: fields.image({
          label: "Cover image",
          description: "The main picture of the case, shown on cards. Landscape works best (4:3).",
          ...workImages,
        }),
        coverAlt: fields.text({
          label: "Cover image description",
          description:
            "Describe what is in the cover picture for people who can’t see it, e.g. “Homepage of the Nordic Frame website”.",
        }),
        shareImage: fields.image({
          label: "Share image",
          description:
            "The picture people see when the link is shared in a messenger. JPG or PNG only (not WebP), best 1200×630 pixels.",
          ...workImages,
        }),
        order: fields.integer({
          label: "Order",
          description: "Position in the list of cases: 1 comes first, then 2, and so on.",
          validation: { isRequired: true },
        }),
        draft: fields.checkbox({
          label: "Draft",
          description: "While this is ticked, the case is hidden from the site.",
          defaultValue: false,
        }),
        // Переклад для /en. Порожнє поле — на англійській сторінці показуємо українське значення.
        en: fields.object(
          {
            role: fields.text({ label: "Role (English)" }),
            tags: fields.array(fields.text({ label: "Tag (English)" }), {
              label: "Tags (English)",
              itemLabel: (props) => props.value,
            }),
            format: fields.text({ label: "Format (English)" }),
            sphere: fields.text({ label: "Industry (English)" }),
            summary: fields.text({ label: "Short description (English)", multiline: true }),
            coverAlt: fields.text({ label: "Cover image description (English)" }),
            // Без картинок: їх англійська сторінка бере з основного тексту, щоб не додавати двічі.
            content: fields.markdoc({
              label: "Case text (English)",
              description: "Text only. Pictures are taken from the main case text and shown after this text.",
              options: { image: false },
            }),
          },
          {
            label: "English version",
            description: "Shown on the English site (/en). Anything left empty falls back to the main version.",
          },
        ),
        content: fields.markdoc({
          label: "Case text",
          description: "The story of the project. Mix text and pictures freely.",
          options: {
            image: workImages,
          },
        }),
      },
    }),
  },
});
