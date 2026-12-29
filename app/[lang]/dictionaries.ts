type Dictionary = {
  title: string;
  description: string;
  languageLabel: string;
  eyebrow: string;
  heading: string;
  introduction: string;
};

const dictionaries = {
  fr: {
    title: "Suivi de projets",
    description: "Une base pour le suivi de projets et de marchés publics.",
    languageLabel: "Langue",
    eyebrow: "Suivi de projets",
    heading: "Une vue claire sur vos projets.",
    introduction:
      "Retrouvez ici prochainement le suivi de vos projets, de leurs coûts, de leurs délais et des marchés associés.",
  },
  en: {
    title: "Project tracking",
    description: "A starting point for tracking projects and public contracts.",
    languageLabel: "Language",
    eyebrow: "Project tracking",
    heading: "A clear view of your projects.",
    introduction:
      "Project tracking, costs, timelines and associated public contracts will be available here in the future.",
  },
} satisfies Record<string, Dictionary>;

export type Locale = keyof typeof dictionaries;

export const locales: Locale[] = ["fr", "en"];

export function hasLocale(locale: string): locale is Locale {
  return Object.hasOwn(dictionaries, locale);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
