/**
 * Entry point of the <script> build: reads the data-asw-* attributes of the
 * script tag and starts the widget.
 */
import { init, InitOptions } from "./index";
import { getScriptDataAttribute, getScriptSrc } from "./utils/getScriptDataAttribute";
import { normalizeFeatures } from "./enum/Features";

/** The font ships next to the script, in fonts/. data-asw-font-url overrides it. */
function getFontUrl(): string | undefined {
    const custom = getScriptDataAttribute("font-url");
    if (custom) {
        return custom;
    }

    const src = getScriptSrc();
    if (!src) {
        return undefined;
    }

    try {
        return new URL("fonts/OpenDyslexic-Regular.woff2", src).href;
    } catch {
        return undefined;
    }
}

function getOffset(): [number, number] | undefined {
    const values = (getScriptDataAttribute("offset") || "")
        .split(",")
        .map(value => value.trim())
        .filter(Boolean)
        .map(Number)
        .filter(Number.isFinite);

    if (!values.length) {
        return undefined;
    }

    return [values[0], values[1] ?? values[0]];
}

function readOptions(): InitOptions {
    const size = Number(getScriptDataAttribute("size"));
    // data-asw-allow-language-change or data-asw-allow-language-change="true" turns it on.
    const allowLanguageChange = getScriptDataAttribute("allow-language-change");

    return {
        lang: getScriptDataAttribute("lang") || undefined,
        position: getScriptDataAttribute("position") || undefined,
        offset: getOffset(),
        size: size > 0 ? size : undefined,
        fontUrl: getFontUrl(),
        allowLanguageChange: allowLanguageChange !== null && allowLanguageChange !== "false",
        // Comma-separated feature keys; empty or missing = all features.
        features: normalizeFeatures(getScriptDataAttribute("features")),
        primaryColor: getScriptDataAttribute("primary-color") || undefined,
        accentColor: getScriptDataAttribute("accent-color") || undefined
    };
}

// Read the attributes now: document.currentScript is only available during this first run.
init(readOptions());

export { init };
