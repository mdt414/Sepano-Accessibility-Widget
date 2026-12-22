import { contrast, parseCssColor } from "./colors";

/**
 * True when the page's background is dark (closer to black than to white).
 * Uses the first non-transparent background of <body>, then <html>; a page
 * with neither is light.
 */
export function isDarkPage(): boolean {
    for (const el of [document.body, document.documentElement]) {
        if (!el) {
            continue;
        }

        const color = parseCssColor(getComputedStyle(el).backgroundColor);
        if (!color || color[3] === 0) {
            continue;
        }

        const rgb: [number, number, number] = [color[0], color[1], color[2]];
        return contrast(rgb, "#FFFFFF") > contrast(rgb, "#000000");
    }

    return false;
}

/**
 * Call `onChange` when the page switches between light and dark: a theme
 * toggle (class, style, data-bs-theme / data-theme on <html> or <body>) or
 * the system colour scheme.
 */
export function observePageTone(onChange: (dark: boolean) => void): void {
    let dark = isDarkPage();

    const check = () => {
        const now = isDarkPage();
        if (now !== dark) {
            dark = now;
            onChange(now);
        }
    };

    const observer = new MutationObserver(check);
    const options = { attributes: true, attributeFilter: ["class", "style", "data-bs-theme", "data-theme"] };
    observer.observe(document.documentElement, options);
    if (document.body) {
        observer.observe(document.body, options);
    }

    // Pages that follow the system scheme change without touching any attribute.
    window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", check);
}
