import { DEFAULT_LANGUAGE, LANGUAGE_DICTIONARY } from "./Languages";
import { userSettings } from "../globals/userSettings";

export function t(label: string): string {
    const dictionary = LANGUAGE_DICTIONARY[userSettings.lang || DEFAULT_LANGUAGE] ?? LANGUAGE_DICTIONARY["en"] ?? {};
    return dictionary[label] ?? label;
}
