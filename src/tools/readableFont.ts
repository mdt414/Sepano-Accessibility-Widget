import { injectToolCSS } from "../utils/cssGenerator";
import IToolConfig from "../types/IToolConfig";
import { ALL_ELEMENT_SELECTORS } from "../enum/Selectors";
import { pluginConfig } from "@/globals/pluginConfig";
import { isCursivePage } from "@/i18n/pageLanguage";

export const readableFontConfig: IToolConfig = {
    id: "readable-font",
    selector: `html`,
    childrenSelector: ALL_ELEMENT_SELECTORS,
    styles: {
        'font-family': '"OpenDyslexic","Comic Sans MS",Arial,Helvetica,sans-serif'
    }
};

function getFontFace(): string {
    if (!pluginConfig.fontUrl) {
        return "";
    }

    // Percent-encode characters that could end the CSS string early.
    const url = pluginConfig.fontUrl.replace(/["\\\n\r]/g, encodeURIComponent);

    return `@font-face{font-family:"OpenDyslexic";src:url("${url}") format("woff2");font-display:swap;}`;
}

/**
 * OpenDyslexic only covers Latin script. On pages in Persian, Arabic or Urdu it
 * would replace the site's own font with Arial, so it is not applied there.
 */
export default function readableFont(enable = false) {
    injectToolCSS({
        ...readableFontConfig,
        css: getFontFace(),
        enable: enable && !isCursivePage()
    });
}
