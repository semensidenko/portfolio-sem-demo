import type { Dictionary } from "./uk";

/**
 * Англійські тексти сайту. Переклад з `uk.ts`, перед публікацією його перевіряє Семен.
 * Структура та сама, що в українській версії: TypeScript не дасть пропустити рядок.
 */
export const en: Dictionary = {
  meta: {
    title: "Semen Sidenko — UI/UX Designer",
    description:
      "I design landing pages and websites that make a business look trustworthy from the very first screen.",
  },
  header: {
    logo: "Semen Sidenko",
    cta: "Start a project",
    nav: [
      { label: "Work", href: "/en/work" },
      // Home anchors with the page address: they work from other pages too (on the home page they just scroll).
      { label: "Packages", href: "/en#packages" },
      { label: "Process", href: "/en#process" },
      { label: "About", href: "/en/about" },
      { label: "Contact", href: "/en/contact" },
    ],
    navLabels: { nav: "Main navigation", open: "Open menu", close: "Close menu", newTab: "(opens in a new tab)" },
    langLabel: "Site language",
  },
  hero: {
    name: "Semen Sidenko",
    roleStrong: "UI/UX designer, 3",
    roleRest: "years of experience",
    worksLabel: "View projects",
    title: "Website design for business",
    body: "Landing pages and websites where the look works for trust: your brand wins clients over from the very first screen.",
    cta: "Start a project",
    carousel: {
      label: "Case studies",
      roleDescription: "carousel",
      showCase: "Show case study",
    },
  },
  cases: {
    fwd: { format: "Multi-page website", sphere: "Creative studio", description: "Website for a creative studio: identity and UI/UX in one system.", alt: "FWD — website for a creative studio" },
    aethraOne: { format: "Multi-page website", sphere: "Automotive & technology", description: "Website for an electric car: a black-and-white visual system and a path from first impression to the configurator.", alt: "AETHRA ONE — website for an electric car" },
    nordicFrame: { format: "Landing page", sphere: "Architecture & real estate", description: "Website for a Scandinavian architecture brand: minimalism, natural materials, a clear grid.", alt: "Nordic Frame — website for an architecture brand" },
  },
  works: {
    label: "01 / Work",
    title: "Work",
    body: "Three projects for different industries: real estate, automotive and a creative studio.",
  },
  packages: {
    label: "02 / Packages",
    title: "Landing page or website\n→ built for your goals",
    body: "Development-ready design: desktop and mobile versions, 2 rounds of revisions and a Figma file.",
    note: "Pricing comes after a short call, in a custom proposal. Timelines depend on whether your copy, logo and photos are ready.",
    items: [
      {
        number: "01",
        category: "One page",
        title: "Landing page",
        description: "For a single product, a launch or an ad campaign",
        facts: ["1 page", "1–2 weeks", "Figma"],
        href: "#package-landing",
      },
      {
        number: "02",
        category: "Multiple pages",
        title: "Website",
        description: "For a company with several services, business lines or a catalog",
        facts: ["up to 8 pages", "3–5 weeks", "Figma"],
        href: "#package-site",
      },
      {
        number: "03",
        category: "Not sure what you need",
        title: "Tell me about\nyour project",
        description: "I'll recommend a format and an estimated timeline",
        facts: ["Reply", "Advice", "Proposal"],
        href: "#package-unsure",
        tone: "dark" as const,
      },
    ],
  },
  process: {
    label: "03 / Process",
    title: "How we work",
    body: "Five steps from the first conversation to handing over the files",
    steps: [
      "A conversation about the business, audience and goal of the site",
      "Analysis of the client's competitors",
      "Structure and website examples",
      "Design: desktop and mobile versions",
      "Revisions and handover: a Figma file",
    ],
  },
  about: {
    label: "04 / About",
    title: "About me",
    phrase: "I design landing pages and websites that earn a business trust from the very first screen.",
    facts: [
      {
        label: "Experience",
        value: "3 years",
        text: "I take a project from analysis and structure to layouts ready for development. I've worked on websites and mobile apps, both in a team and directly with clients.",
      },
      {
        label: "Industries",
        value: "Real estate, automotive, studios",
        text: "Trust is earned differently in every industry. So I start with analysis: who your clients are, what matters to them and how you differ from your competitors.",
      },
      {
        label: "Tools",
        value: "Figma, Claude, Jitter, Midjourney and\u00a0more",
        text: "I design within a system: grid, components, styles and responsive versions. It keeps the site consistent and simplifies development. I use AI and motion when the task calls for them.",
      },
      {
        label: "Format",
        value: "Project-based work",
        text: "I take on few projects at a time, so yours gets the attention it needs. I explain every decision in plain words and stay in touch until the layouts are handed over.",
      },
    ],
    more: "More about me",
  },
  footer: {
    emailLabel: "Email · click to copy",
    copied: "Copied ✓",
    email: "semensidenko1998@gmail.com",
    copyright: "© 2026 Semen Sidenko",
    toTop: "Back to top",
    privacy: "Privacy policy",
    navLabel: "Menu",
    channelsLabel: "Channels",
    channels: [
      { label: "Telegram", value: "@Semyon98", href: "https://t.me/Semyon98", icon: "telegram" as const },
      { label: "Behance", value: "behance.net/semensidenko", href: "https://www.behance.net/semensidenko", icon: "behance" as const },
      { label: "Dribbble", value: "dribbble.com/sema98", href: "https://dribbble.com/sema98", icon: "dribbble" as const },
    ],
    newTab: "(opens in a new tab)",
  },
  contact: {
    label: "05 / Contact",
    title: "Tell me about\nyour project?",
    intro: "Write **a few words** about your task, and I'll **get back to you**",
    fields: {
      name: "Your name",
      email: "Email",
      message: "Message",
    },
    messageHint: "Up to 1000 characters",
    // Вибір пакета над полями; картки «Пакетів» ведуть на свій варіант (#package-…) і вмикають його.
    package: {
      legend: "What do you need",
      options: {
        landing: "Landing page",
        site: "Website",
        unsure: "Not sure yet",
      },
    },
    submit: "Send",
    sending: "Sending…",
    replyTime: "I'll reply within a day.",
    note: "No commitment.",
    privacyLead: "See how I handle your data in the",
    privacyLink: "privacy policy",
    summaryTitle: "The form wasn't sent: please fix the fields below",
    errorPrefix: "Error:",
    errors: {
      nameEmpty: "Enter your name",
      emailEmpty: "Enter your email",
      emailFormat: "Enter an email like name@example.com",
      messageEmpty: "Write a few words about your task",
      messageTooLong: "Shorten your message to 1000 characters",
    },
    success: "Thank you! Your request has been sent, and I'll reply to your email",
    sendFailed: "Your request wasn't sent. Please try again or email me at semensidenko1998@gmail.com.",
    trap: "Do not fill in this field",
    // Line under the form on the home page: link to the Contact page.
    pageLead: "Email, Telegram, Behance and Dribbble are on the",
    pageLink: "Contact page",
  },
  /** Contact page (/en/contact). The form on it uses the `contact` texts. */
  contactPage: {
    meta: {
      title: "Contact — Semen Sidenko",
      description: "Tell me about your project or just write. I reply within a day.",
    },
    title: "Contact",
    intro: "Tell me about your project or just write. I reply within a day.",
    channelsTitle: "Ways to reach me",
    emailLabel: "Email",
    copy: "Copy email",
    copied: "Email copied",
    // LinkedIn appears once there is a profile address (empty href hides the channel).
    channels: [
      { label: "LinkedIn", value: "LinkedIn", href: "", icon: "linkedin" as const },
      { label: "Behance", value: "behance.net/semensidenko", href: "https://www.behance.net/semensidenko", icon: "behance" as const },
      { label: "Dribbble", value: "dribbble.com/sema98", href: "https://dribbble.com/sema98", icon: "dribbble" as const },
      { label: "Telegram", value: "@Semyon98", href: "https://t.me/Semyon98", icon: "telegram" as const },
    ],
    formTitle: "Or write here",
  },
  /** About page (/en/about). Translation of docs/drafts/about.md; Semen checks it. */
  aboutPage: {
    meta: {
      title: "About — Semen Sidenko",
      description: "I'm Semen Sidenko, a UI/UX designer. I design landing pages and multi-page websites for businesses.",
    },
    label: "01 / About",
    title: "Design that works for your business",
    roles: ["UI/UX designer", "Project-based work"],
    bio: [
      "I'm Semen Sidenko, a **UI/UX designer**. I design **landing pages and multi-page websites for businesses**. A website is the first impression of your company, and it decides **whether a client will trust you**.",
      "So my job is to design it in a way **that works for your business**. Before design, I worked in a creative field. That's where my **attention to detail** comes from, along with a feel for **how form shapes people's impressions**.",
    ],
    photoAlt: "Semen Sidenko",
    experience: {
      label: "02 / Experience",
      title: "Experience",
      body: "For three years I've been designing web projects and mobile apps. I've taken projects from the first idea to the finished result, both in a team and for clients. You can see my work on Behance.",
      link: "See my work on Behance",
    },
    approach: {
      label: "03 / How I work",
      title: "How I work",
      items: [
        {
          title: "I start with your business.",
          text: "I figure out who your clients are, what matters to them and how you differ from competitors.",
        },
        {
          title: "I explain my decisions.",
          text: "Every design decision is based on this analysis, and I explain it in plain words.",
        },
        {
          title: "We choose the style together.",
          text: "Before the main work, I show style examples and a few options for the first screen.",
        },
        {
          title: "I think about development.",
          text: "I design every page for desktop and mobile. The developer gets everything needed to build the design precisely.",
        },
        {
          title: "I stay in touch.",
          text: "Throughout the project I answer questions, and I work on only a few projects at a time.",
        },
      ],
    },
    tools: {
      label: "04 / Tools",
      title: "Tools",
      items: ["Figma", "Claude", "Jitter", "Midjourney", "Photoshop"],
    },
    cta: {
      label: "05 / Contact",
      title: "Have a project?",
      body: "Tell me about it, and I'll suggest how to approach it.",
      button: "Start a project",
    },
  },
  notFound: {
    metaTitle: "Page not found — Semen Sidenko",
    label: "Error 404",
    title: "This page doesn't exist",
    body: "Its address may have changed, or there's a mistake in the link. Start from the homepage or take a look at my projects.",
    home: "Go to homepage",
    works: "View projects",
  },
  preview: { label: "Preview mode: drafts are visible", exit: "Exit preview" },
  workPage: {
    meta: {
      title: "Work — Semen Sidenko",
      description: "Landing pages and multi-page websites I designed: real estate, automotive, a creative studio.",
    },
    title: "Work",
    body: "Landing pages and multi-page websites for different industries: real estate, automotive, a creative studio.",
    listTitle: "Cases",
  },
  /** Privacy policy (/en/privacy). When to change it: docs/privacy.md. */
  privacyPage: {
    meta: {
      title: "Privacy policy — Semen Sidenko",
      description: "What data this site collects, why I need it, who processes it and how to ask me to delete it.",
    },
    label: "Privacy policy",
    title: "Your data",
    intro: "In short: I only get what you write in the form yourself, and I use it to reply to you. I don't sell data, and the site has no ads or tracking.",
    updated: "Updated 25 December 2026",
    items: [
      {
        title: "Who is responsible",
        text: ["I am: Semen Sidenko, a UI/UX designer and the owner of this site. My email is at the bottom of the page."],
      },
      {
        title: "What I receive",
        text: ["When you send the form:"],
        list: [
          "your name, or what you'd like to be called;",
          "your email address;",
          "your message;",
          "the package, if you selected one.",
        ],
      },
      {
        title: "Why I need it",
        text: [
          "To reply to you, discuss your task and prepare a proposal. I don't run mailing lists or send ads to your email.",
          "The legal basis under the GDPR is taking steps at your request before a possible contract (Article 6(1)(b)) and my legitimate interest in answering enquiries and keeping the site secure (Article 6(1)(f)).",
          "You don't have to send the form, but I can't reply without your name, email and message.",
        ],
      },
      {
        title: "Who else processes data",
        text: ["The site runs on third-party services. They only get what they need to do their job:"],
        list: [
          "Resend delivers your request to my inbox;",
          "Google stores the emails: my mailbox is on Gmail;",
          "Vercel hosts the site and, like any hosting provider, processes technical data about visits: IP address, approximate location based on it, browser type and time of the request.",
        ],
        links: [
          { label: "Resend privacy policy", href: "https://resend.com/legal/privacy-policy" },
          { label: "Vercel privacy notice", href: "https://vercel.com/legal/privacy-notice" },
          { label: "Google privacy policy", href: "https://policies.google.com/privacy" },
        ],
      },
      {
        title: "Where data is stored",
        text: ["These are US companies, so data may be processed in the United States; Resend, in particular, stores it there. For transfers from Europe they rely on the EU Standard Contractual Clauses or the EU–U.S. Data Privacy Framework."],
      },
      {
        title: "How long I keep it",
        text: [
          "I keep emails with requests while we discuss your task or work together, and after that for as long as they may be needed for that project. If you ask me to delete them sooner, I will, unless the law requires me to keep them.",
          "Resend keeps its copy of the email for up to 30 days.",
        ],
      },
      {
        title: "Cookies",
        text: ["The site sets no cookies for visitors and has no analytics or advertising trackers. Links to Telegram, Behance and Dribbble lead to other sites, where their own rules apply."],
      },
      {
        title: "Your rights",
        text: ["You can ask me to:"],
        list: [
          "show you what data of yours I have and send you a copy;",
          "correct or delete it;",
          "restrict processing, or stop it if you object.",
        ],
      },
      {
        title: "How to contact me",
        text: [
          "Email me and I'll reply within a month. I may ask you to confirm that the data is really yours.",
          "If you're not happy with my answer, you can complain to the data protection authority in your country or, in Ukraine, to the Ukrainian Parliament Commissioner for Human Rights.",
        ],
      },
    ],
  },
  casePage: {
    labels: { summary: "About the project", role: "Role", year: "Year", format: "Format", sphere: "Industry", tags: "Tags" },
    others: "Other projects",
    cta: {
      label: "Contact",
      title: "Have a project?",
      body: "Tell me about it, and I'll suggest how to approach it.",
      button: "Start a project",
    },
  },
};
