export const LANGUAGES = ['es', 'pt-BR', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'es';

/** Matches by language only, so any Portuguese device gets pt-BR. */
export function resolveLanguage(languageCode: string | null | undefined): Language {
  return LANGUAGES.find((language) => language.split('-')[0] === languageCode) ?? DEFAULT_LANGUAGE;
}
