// Platzhaltertexte für die Entwürfe. Echte Inhalte werden später nachgeliefert.

export const locales = ['de', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'de';

export const languageNames: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
};

export type FocusAreaId = 'software-engineering' | 'platform-devops' | 'applied-ai';

interface Dictionary {
  meta: { title: string; description: string };
  nav: { projects: string; about: string; contact: string };
  hero: {
    role: string;
    tagline: string;
    location: string;
    availability: string;
    scrollHint: string;
  };
  focusAreas: {
    heading: string;
    intro: string;
    items: Record<FocusAreaId, { title: string; text: string }>;
  };
  projects: { heading: string; intro: string; all: string; client: string; side: string };
  about: { heading: string; text: string; more: string };
  contact: { heading: string; text: string; cta: string };
  footer: { imprint: string; privacy: string };
  intro: { skip: string };
  languageToggle: string;
}

export const ui: Record<Locale, Dictionary> = {
  de: {
    meta: {
      title: 'Cong Son Nguyen – Software Engineer in Dresden',
      description:
        'Software Engineering, Platform & DevOps und Applied AI. Cong Son Nguyen baut Software, die läuft, und die Plattformen, auf denen sie läuft.',
    },
    nav: { projects: 'Projekte', about: 'Über mich', contact: 'Kontakt' },
    hero: {
      role: 'Software Engineer',
      tagline: 'Ich baue Software, die läuft – und die Plattformen, auf denen sie läuft.',
      location: 'Based in Dresden',
      availability: 'Verfügbar für Projekte ab Q1 2027',
      scrollHint: 'Scrollen',
    },
    focusAreas: {
      heading: 'Womit ich arbeite',
      intro: 'Drei Felder, ein Ziel: Software, die im Alltag zuverlässig funktioniert.',
      items: {
        'software-engineering': {
          title: 'Software Engineering',
          text: 'Anwendungen von der ersten Skizze bis zum Betrieb. Sauberer Code, klare Schnittstellen, Tests, auf die man sich verlassen kann.',
        },
        'platform-devops': {
          title: 'Platform & DevOps',
          text: 'Pipelines, Infrastruktur als Code und GitOps. Damit Deployments langweilig werden – im besten Sinne.',
        },
        'applied-ai': {
          title: 'Applied AI',
          text: 'KI dort einsetzen, wo sie echten Nutzen bringt: in Software, in Prozessen, im Entwickleralltag.',
        },
      },
    },
    projects: {
      heading: 'Ausgewählte Projekte',
      intro: 'Ein paar Arbeiten, auf die ich stolz bin.',
      all: 'Alle Projekte',
      client: 'Kundenprojekt',
      side: 'Eigenes Projekt',
    },
    about: {
      heading: 'Über mich',
      text: 'Ich bin Cong Son, Software Engineer aus Dresden. Seit 2020 bewege ich mich zwischen Code und Infrastruktur – und seit einiger Zeit immer öfter dort, wo KI ins Spiel kommt. Platzhaltertext, der echte folgt.',
      more: 'Mehr über mich',
    },
    contact: {
      heading: 'Lass uns etwas bauen.',
      text: 'Du hast ein Projekt im Kopf? Schreib mir einfach.',
      cta: 'E-Mail schreiben',
    },
    footer: { imprint: 'Impressum', privacy: 'Datenschutz' },
    intro: { skip: 'Überspringen' },
    languageToggle: 'Sprache wechseln',
  },
  en: {
    meta: {
      title: 'Cong Son Nguyen – Software Engineer in Dresden',
      description:
        'Software Engineering, Platform & DevOps and Applied AI. Cong Son Nguyen builds software that runs, and the platforms it runs on.',
    },
    nav: { projects: 'Projects', about: 'About', contact: 'Contact' },
    hero: {
      role: 'Software Engineer',
      tagline: 'I build software that runs – and the platforms it runs on.',
      location: 'Based in Dresden',
      availability: 'Available for projects from Q1 2027',
      scrollHint: 'Scroll',
    },
    focusAreas: {
      heading: 'What I work on',
      intro: 'Three fields, one goal: software that holds up in everyday use.',
      items: {
        'software-engineering': {
          title: 'Software Engineering',
          text: 'Applications from the first sketch to production. Clean code, clear interfaces, tests you can rely on.',
        },
        'platform-devops': {
          title: 'Platform & DevOps',
          text: 'Pipelines, infrastructure as code and GitOps. So deployments get boring – in the best way.',
        },
        'applied-ai': {
          title: 'Applied AI',
          text: 'Using AI where it actually helps: in software, in processes, in everyday engineering work.',
        },
      },
    },
    projects: {
      heading: 'Selected projects',
      intro: 'A few pieces of work I am proud of.',
      all: 'All projects',
      client: 'Client project',
      side: 'Side project',
    },
    about: {
      heading: 'About',
      text: 'I am Cong Son, a software engineer from Dresden. Since 2020 I have been moving between code and infrastructure – and lately more and more where AI comes in. Placeholder text, the real one will follow.',
      more: 'More about me',
    },
    contact: {
      heading: "Let's build something.",
      text: 'Got a project in mind? Just write me.',
      cta: 'Send an email',
    },
    footer: { imprint: 'Imprint', privacy: 'Privacy' },
    intro: { skip: 'Skip' },
    languageToggle: 'Switch language',
  },
};

export function getLocale(currentLocale: string | undefined): Locale {
  return (locales as readonly string[]).includes(currentLocale ?? '')
    ? (currentLocale as Locale)
    : defaultLocale;
}

export function t(locale: Locale): Dictionary {
  return ui[locale];
}
