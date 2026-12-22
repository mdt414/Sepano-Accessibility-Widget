// document.currentScript is only set while the script first runs, so capture it now.
const currentScript = typeof document !== "undefined"
    ? document.currentScript as HTMLScriptElement | null
    : null;

/** Read data-asw-<attr> from the widget's <script> tag, or from any element carrying it. */
export function getScriptDataAttribute(attr: string): string | null {
    const key = `data-asw-${attr}`;

    if (currentScript?.hasAttribute(key)) {
        return currentScript.getAttribute(key);
    }

    return document.querySelector(`[${key}]`)?.getAttribute(key) ?? null;
}

/** Absolute URL of the widget script, when loaded with a classic <script src>. */
export function getScriptSrc(): string | undefined {
    return currentScript?.src || undefined;
}
