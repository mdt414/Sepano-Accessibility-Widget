/**
 * Colour helpers: contrast (WCAG 2.x relative luminance), mixing, and the
 * widget's custom colours. A site may set a primary and an accent colour;
 * everything else is derived so the menu keeps WCAG AAA contrast.
 */

type RGB = [number, number, number];

export const DEFAULT_PRIMARY = "#182F3F";   // Sepano navy
export const DEFAULT_ACCENT = "#3FCF8A";    // Sepano green

const WHITE = "#FFFFFF";
const BLACK = "#000000";
/** The menu's background, the lightest surface primary text sits on. */
const MENU_BACKGROUND = "#F1F6F4";
/** Preferred text colour on the accent (the reset button's label). */
const DARK_TEXT = "#0B1B28";

const TEXT_RATIO = 7;   // WCAG 1.4.6 (AAA)
const FOCUS_RATIO = 3;  // WCAG 2.4.13 (AAA)

/** "#abc", "#aabbcc" (any case) → "#AABBCC"; anything else → undefined. */
export function parseHex(value?: string | null): string | undefined {
    const match = String(value ?? "").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!match) {
        return undefined;
    }

    const hex = match[1].length === 3
        ? match[1].split("").map(c => c + c).join("")
        : match[1];

    return `#${hex.toUpperCase()}`;
}

function toRgb(hex: string): RGB {
    return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as RGB;
}

function toHex([r, g, b]: RGB): string {
    return "#" + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** "rgb(1, 2, 3)" / "rgba(1, 2, 3, 0.5)" → [r, g, b, a]; undefined if not parsable. */
export function parseCssColor(value: string): [number, number, number, number] | undefined {
    const numbers = value.match(/[\d.]+/g)?.map(Number);
    if (!numbers || numbers.length < 3 || !value.startsWith("rgb")) {
        return undefined;
    }

    return [numbers[0], numbers[1], numbers[2], numbers[3] ?? 1];
}

export function luminance(color: string | RGB): number {
    const rgb = typeof color === "string" ? toRgb(color) : color;
    const [r, g, b] = rgb
        .map(v => v / 255)
        .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string | RGB, b: string | RGB): number {
    const x = luminance(a);
    const y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Mix `a` towards `b` by `amount` (0 = a, 1 = b). */
export function mix(a: string, b: string, amount: number): string {
    const x = toRgb(a);
    const y = toRgb(b);
    return toHex(x.map((v, i) => v + (y[i] - v) * amount) as RGB);
}

/** Why a primary colour cannot be used (text on white and on the menu background), or undefined. */
export function primaryProblem(primary: string): string | undefined {
    const ratio = Math.min(contrast(primary, WHITE), contrast(primary, MENU_BACKGROUND));
    return ratio < TEXT_RATIO
        ? `primary colour ${primary} has ${ratio.toFixed(2)}:1 contrast with the menu background; at least ${TEXT_RATIO}:1 is needed`
        : undefined;
}

/** Why an accent colour cannot be used (no text colour reaches 7:1 on it), or undefined. */
export function accentProblem(accent: string): string | undefined {
    const ratio = Math.max(contrast(accent, DARK_TEXT), contrast(accent, WHITE));
    return ratio < TEXT_RATIO
        ? `accent colour ${accent} gives text at most ${ratio.toFixed(2)}:1 contrast; at least ${TEXT_RATIO}:1 is needed`
        : undefined;
}

/**
 * CSS variables for custom colours, to set on .asw-container. Invalid or
 * too-low-contrast colours are ignored (with a console warning), so the
 * widget always keeps AAA contrast. No custom colours → no variables.
 */
export function colorVariables(primaryInput?: string, accentInput?: string): Record<string, string> {
    const vars: Record<string, string> = {};

    const primary = validColor(primaryInput, primaryProblem);
    const accent = validColor(accentInput, accentProblem);

    if (!primary && !accent) {
        return vars;
    }

    const p = primary ?? DEFAULT_PRIMARY;
    const a = accent ?? DEFAULT_ACCENT;

    if (primary) {
        vars["--asw-navy"] = p;
        vars["--asw-deep-navy"] = mix(p, BLACK, 0.35);
    }

    if (accent) {
        const onAccent = contrast(a, DARK_TEXT) >= TEXT_RATIO ? DARK_TEXT : WHITE;
        vars["--asw-green"] = a;
        vars["--asw-on-accent"] = onAccent;
        vars["--asw-accent-hover"] = accentHover(a, onAccent);
    }

    // Light tint behind selected options: primary labels on it must keep 7:1.
    vars["--asw-tint"] = firstMix(a, WHITE, [0.88, 0.92, 0.96], c => contrast(p, c) >= TEXT_RATIO) ?? WHITE;
    // Focus colour on the primary header (and the launcher's outer ring): 3:1 against the primary.
    vars["--asw-mint"] = firstMix(a, WHITE, [0.3, 0.45, 0.6, 0.75, 0.9], c => contrast(c, p) >= FOCUS_RATIO) ?? WHITE;

    return vars;
}

function validColor(input: string | undefined, problem: (c: string) => string | undefined): string | undefined {
    if (!input) {
        return undefined;
    }

    const color = parseHex(input);
    const reason = color ? problem(color) : `"${input}" is not a #rrggbb colour`;
    if (reason) {
        console.warn(`Sepano Accessibility: ${reason}; using the default.`);
        return undefined;
    }

    return color;
}

/** Hover shade of the accent that keeps the label at 7:1. */
function accentHover(accent: string, onAccent: string): string {
    const towards = onAccent === WHITE ? BLACK : WHITE;
    return firstMix(accent, towards, [0.3, 0.2, 0.1], c => contrast(onAccent, c) >= TEXT_RATIO) ?? accent;
}

function firstMix(from: string, to: string, amounts: number[], ok: (color: string) => boolean): string | undefined {
    return amounts.map(amount => mix(from, to, amount)).find(ok);
}
