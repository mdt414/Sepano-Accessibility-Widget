export interface ILanguage {
  code: string;
  label: string;
}

/** Menu languages. Persian is the default; English is the only other option. */
export const LANGUAGES: ILanguage[] = [
  { code: "fa", label: "فارسی" },
  { code: "en", label: "English" }
];

export const DEFAULT_LANGUAGE = "fa";

/** Languages whose menu must be laid out right to left. */
const RTL_LANGUAGES = ["ar", "fa", "he", "ur"];

/**
 * Languages written in a cursive (joined) script. Extra letter spacing pulls
 * their letters apart, and Latin dyslexia fonts have no glyphs for them.
 */
const CURSIVE_SCRIPT_LANGUAGES = ["ar", "fa", "ur", "ps", "sd", "ug", "ckb"];

/**
 * Turn any language tag (e.g. "fa-IR", "EN_us") into one of the codes in
 * LANGUAGES, or undefined when we have no translation for it.
 */
export function resolveLanguage(input?: string | null): string | undefined {
  if (!input) {
    return undefined;
  }

  const parts = String(input).trim().replace(/_/g, "-").toLowerCase().split("-");

  for (let i = parts.length; i > 0; i--) {
    const candidate = parts.slice(0, i).join("-");

    const match = LANGUAGES.find(lang => lang.code.toLowerCase() === candidate);
    if (match) {
      return match.code;
    }
  }

  return undefined;
}

function baseLanguage(lang?: string | null): string {
  return String(lang || "").trim().toLowerCase().split(/[-_]/)[0];
}

export function isRTL(lang?: string | null): boolean {
  return RTL_LANGUAGES.includes(baseLanguage(lang));
}

export function isCursiveScript(lang?: string | null): boolean {
  return CURSIVE_SCRIPT_LANGUAGES.includes(baseLanguage(lang));
}

export const LANGUAGE_DICTIONARY: Record<string, Record<string, string>> = {};

export async function loadLanguages() {
  await Promise.all(LANGUAGES.map(async ({ code }) => {
    // esbuild bundles every file matched by this template, so no request is made at runtime.
    LANGUAGE_DICTIONARY[code] = (await import(`../locales/${code}.json`)).default;
  }));
}
