// Platzhaltertexte für die Entwürfe. Echte Inhalte werden später nachgeliefert.

export const locales = ['de', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'de';

export const languageNames: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
};

export type FocusAreaId = 'software-engineering' | 'platform-devops' | 'applied-ai';
export const focusAreaIds: FocusAreaId[] = ['software-engineering', 'platform-devops', 'applied-ai'];

// Platzhalter: Die echte Kontaktadresse liefert Cong Son nach.
export const contactEmail = 'hallo@csnguyen.de';

export const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/Sony2k20' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/cong-son-nguyen-8a86b520b/' },
  { label: 'Xing', href: 'https://www.xing.com/profile/CongSon_Nguyen/cv' },
];

interface Dictionary {
  meta: { title: string; description: string };
  nav: { label: string; focus: string; projects: string; about: string; contact: string };
  intro: { greeting: string; skip: string };
  hero: {
    role: string;
    /** Satz in drei Teilen: Der mittlere Teil bekommt die handgezeichnete Unterstreichung. */
    tagline: [string, string, string];
    location: string;
    timeLabel: string;
    availability: string;
    portraitAlt: string;
    scrollHint: string;
  };
  statement: { heading: string; text: string };
  focusAreas: {
    heading: string;
    intro: string;
    items: Record<FocusAreaId, { title: string; text: string; tags: string[] }>;
  };
  projects: {
    heading: string;
    intro: string;
    client: string;
    side: string;
    open: string;
    pathSegment: string;
  };
  about: { heading: string; text: string; more: string; photoAlt: string; pathSegment: string };
  contact: { heading: string; text: string; emailLabel: string; elsewhere: string };
  footer: { imprint: string; privacy: string; imprintPath: string; privacyPath: string };
  languageToggle: string;
}

export const ui: Record<Locale, Dictionary> = {
  de: {
    meta: {
      title: 'Cong Son Nguyen – Software Engineer in Dresden',
      description:
        'Software Engineering, Platform & DevOps und Applied AI. Cong Son Nguyen baut Software, die läuft, und die Plattformen, auf denen sie läuft.',
    },
    nav: {
      label: 'Hauptnavigation',
      focus: 'Schwerpunkte',
      projects: 'Projekte',
      about: 'Über mich',
      contact: 'Kontakt',
    },
    intro: { greeting: 'Hallo.', skip: 'Überspringen' },
    hero: {
      role: 'Software Engineer',
      tagline: ['Ich baue Software, die ', 'läuft', ' – und die Plattformen, auf denen sie läuft.'],
      location: 'Based in Dresden',
      timeLabel: 'Ortszeit',
      availability: 'Verfügbar für Projekte ab Q1 2027',
      portraitAlt: 'Porträt von Cong Son Nguyen',
      scrollHint: 'Scrollen',
    },
    statement: {
      heading: 'Worum es mir geht',
      text: 'Gute Software fällt nicht auf. Sie läuft einfach. Dafür schreibe ich den Code, baue die Plattform darunter und setze KI dort ein, wo sie wirklich Arbeit abnimmt.',
    },
    focusAreas: {
      heading: 'Womit ich arbeite',
      intro: 'Drei Felder, ein Ziel: Software, die im Alltag zuverlässig funktioniert.',
      items: {
        'software-engineering': {
          title: 'Software Engineering',
          text: 'Anwendungen von der ersten Skizze bis zum Betrieb. Sauberer Code, klare Schnittstellen und Tests, auf die man sich verlassen kann.',
          tags: ['Java', 'Spring Boot', 'TypeScript', 'Angular', 'NestJS'],
        },
        'platform-devops': {
          title: 'Platform & DevOps',
          text: 'Pipelines, Infrastruktur als Code und GitOps. Damit Deployments langweilig werden, im besten Sinne.',
          tags: ['Google Cloud', 'Kubernetes', 'Terraform', 'Ansible', 'GitOps'],
        },
        'applied-ai': {
          title: 'Applied AI',
          text: 'KI dort einsetzen, wo sie echten Nutzen bringt: in Software, in Prozessen und im Entwickleralltag.',
          tags: ['LLM-Integration', 'RAG', 'Agenten', 'Evals'],
        },
      },
    },
    projects: {
      heading: 'Ausgewählte Projekte',
      intro: 'Ein paar Arbeiten, auf die ich stolz bin.',
      client: 'Kundenprojekt',
      side: 'Eigenes Projekt',
      open: 'Projekt ansehen',
      pathSegment: 'projekte',
    },
    about: {
      heading: 'Über mich',
      text: 'Ich bin Cong Son, Software Engineer aus Dresden. Seit 2020 bewege ich mich zwischen Code und Infrastruktur, und seit einiger Zeit immer öfter dort, wo KI ins Spiel kommt. Platzhaltertext, der echte folgt.',
      more: 'Mehr über mich',
      photoAlt: 'Cong Son mit Regenschirm auf einem Aussichtspunkt über Kyoto, neben ihm sitzt ein Makake auf einem Holzpfosten',
      pathSegment: 'ueber-mich',
    },
    contact: {
      heading: 'Lass uns etwas bauen.',
      text: 'Du hast ein Projekt im Kopf? Schreib mir einfach.',
      emailLabel: 'E-Mail an Cong Son schreiben',
      elsewhere: 'Auch zu finden auf',
    },
    footer: {
      imprint: 'Impressum',
      privacy: 'Datenschutz',
      imprintPath: 'impressum',
      privacyPath: 'datenschutz',
    },
    languageToggle: 'Sprache wechseln',
  },
  en: {
    meta: {
      title: 'Cong Son Nguyen – Software Engineer in Dresden',
      description:
        'Software Engineering, Platform & DevOps and Applied AI. Cong Son Nguyen builds software that runs, and the platforms it runs on.',
    },
    nav: {
      label: 'Main navigation',
      focus: 'Focus',
      projects: 'Projects',
      about: 'About',
      contact: 'Contact',
    },
    intro: { greeting: 'Hello.', skip: 'Skip' },
    hero: {
      role: 'Software Engineer',
      tagline: ['I build software that ', 'runs', ' – and the platforms it runs on.'],
      location: 'Based in Dresden',
      timeLabel: 'Local time',
      availability: 'Available for projects from Q1 2027',
      portraitAlt: 'Portrait of Cong Son Nguyen',
      scrollHint: 'Scroll',
    },
    statement: {
      heading: 'What I care about',
      text: 'Good software goes unnoticed. It just runs. So I write the code, build the platform beneath it and bring in AI where it actually takes work off people’s hands.',
    },
    focusAreas: {
      heading: 'What I work on',
      intro: 'Three fields, one goal: software that holds up in everyday use.',
      items: {
        'software-engineering': {
          title: 'Software Engineering',
          text: 'Applications from the first sketch to production. Clean code, clear interfaces and tests you can rely on.',
          tags: ['Java', 'Spring Boot', 'TypeScript', 'Angular', 'NestJS'],
        },
        'platform-devops': {
          title: 'Platform & DevOps',
          text: 'Pipelines, infrastructure as code and GitOps. So deployments get boring, in the best way.',
          tags: ['Google Cloud', 'Kubernetes', 'Terraform', 'Ansible', 'GitOps'],
        },
        'applied-ai': {
          title: 'Applied AI',
          text: 'Using AI where it actually helps: in software, in processes and in everyday engineering work.',
          tags: ['LLM integration', 'RAG', 'Agents', 'Evals'],
        },
      },
    },
    projects: {
      heading: 'Selected projects',
      intro: 'A few pieces of work I am proud of.',
      client: 'Client project',
      side: 'Side project',
      open: 'View project',
      pathSegment: 'projects',
    },
    about: {
      heading: 'About me',
      text: 'I am Cong Son, a software engineer from Dresden. Since 2020 I have been moving between code and infrastructure, and lately more and more where AI comes in. Placeholder text, the real one will follow.',
      more: 'More about me',
      photoAlt: 'Cong Son holding an umbrella at a lookout above Kyoto, a macaque sitting on a wooden post next to him',
      pathSegment: 'about',
    },
    contact: {
      heading: "Let's build something.",
      text: 'Got a project in mind? Just write me.',
      emailLabel: 'Write an email to Cong Son',
      elsewhere: 'Also on',
    },
    footer: {
      imprint: 'Imprint',
      privacy: 'Privacy',
      imprintPath: 'imprint',
      privacyPath: 'privacy',
    },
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
