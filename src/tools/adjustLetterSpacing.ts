import { injectToolCSS } from "../utils/cssGenerator";
import { ALL_ELEMENT_SELECTORS } from "../enum/Selectors";
import IToolConfig from "../types/IToolConfig";
import { isCursivePage } from "@/i18n/pageLanguage";

export const adjustLetterSpacingConfig: IToolConfig = {
    id: "letter-spacing",
    selector: `html`,
    childrenSelector: ALL_ELEMENT_SELECTORS,
    styles: {
        'letter-spacing': '2px'
    }
};

/**
 * In joined scripts (Persian, Arabic, Urdu) letter spacing breaks the joins
 * between letters, so on those pages the space between words is widened instead.
 */
const cursiveScriptStyles = {
    'word-spacing': '0.3em'
};

export default function adjustLetterSpacing(enable = false) {
    injectToolCSS({
        ...adjustLetterSpacingConfig,
        styles: isCursivePage() ? cursiveScriptStyles : adjustLetterSpacingConfig.styles,
        enable
    });
}
