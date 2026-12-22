import { ICON_SELECTOR } from '@/enum/Selectors';

const FONT_SIZE_SELECTOR = 'h1,h2,h3,h4,h5,h6,p,a,dl,dt,dd,li,ol,th,td,span,blockquote,label,figcaption';
const ICON_SELECTOR_SET = new Set(ICON_SELECTOR);

// Stored on each scaled element so it can be restored exactly.
const ORG_SIZE = "aswOrgFontSize";          // data-asw-org-font-size: original computed size, px
const ORG_INLINE = "aswOrgInlineFontSize";  // data-asw-org-inline-font-size: original inline value + priority

let currentMultiplier = 1;
let observer: MutationObserver | undefined;
let pendingFrame = 0;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;

function getTargets(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>(FONT_SIZE_SELECTOR)).filter(el =>
        !el.closest(".asw-container") &&
        !Array.from(el.classList).some(cls => ICON_SELECTOR_SET.has(cls))
    );
}

function restore(el: HTMLElement) {
    if (el.dataset[ORG_SIZE] === undefined) {
        return;
    }

    const [value = "", priority = ""] = (el.dataset[ORG_INLINE] || "").split("|");
    el.style.removeProperty("font-size");
    if (value) {
        el.style.setProperty("font-size", value, priority);
    }

    delete el.dataset[ORG_SIZE];
    delete el.dataset[ORG_INLINE];
}

function restoreAll() {
    document.querySelectorAll<HTMLElement>("[data-asw-org-font-size]").forEach(restore);
}

/**
 * Original size of an element that has not been scaled yet. An element added
 * after scaling may only be inheriting its already-scaled parent's size; in
 * that case use the parent's original size so it is not scaled twice.
 */
function getOriginalSize(el: HTMLElement): number {
    const computed = parseFloat(getComputedStyle(el).fontSize);
    const scaledAncestor = el.parentElement?.closest<HTMLElement>("[data-asw-org-font-size]");

    if (scaledAncestor) {
        const ancestorSize = parseFloat(getComputedStyle(scaledAncestor).fontSize);
        if (Math.abs(ancestorSize - computed) < 0.01) {
            return Number(scaledAncestor.dataset[ORG_SIZE]);
        }
    }

    return computed;
}

function apply(multiplier: number) {
    const targets = getTargets();

    // Read every size before writing any, so nested elements are measured unscaled.
    const sizes = targets.map(el =>
        el.dataset[ORG_SIZE] !== undefined ? Number(el.dataset[ORG_SIZE]) : getOriginalSize(el)
    );

    targets.forEach((el, i) => {
        const original = sizes[i];
        if (!original) {
            return;
        }

        if (el.dataset[ORG_SIZE] === undefined) {
            el.dataset[ORG_SIZE] = String(original);
            el.dataset[ORG_INLINE] = `${el.style.getPropertyValue("font-size")}|${el.style.getPropertyPriority("font-size")}`;
        }

        el.style.setProperty("font-size", `${Math.round(original * multiplier * 100) / 100}px`, "important");
    });
}

function scheduleApply() {
    if (pendingFrame) {
        return;
    }

    pendingFrame = requestAnimationFrame(() => {
        pendingFrame = 0;
        if (currentMultiplier !== 1) {
            apply(currentMultiplier);
        }
    });
}

function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (currentMultiplier !== 1) {
            // Responsive font sizes may have changed: measure again from scratch.
            restoreAll();
            apply(currentMultiplier);
        }
    }, 200);
}

function startWatching() {
    if (observer) {
        return;
    }

    // Scale content that is added later (single-page apps, lazy-loaded sections).
    observer = new MutationObserver(scheduleApply);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", onResize);
}

function stopWatching() {
    observer?.disconnect();
    observer = undefined;
    window.removeEventListener("resize", onResize);
}

export default function adjustFontSize(multiplier?: number) {
    currentMultiplier = Number(multiplier) || 1;

    if (currentMultiplier === 1) {
        // Nothing to do: leave the page's own (possibly responsive) sizes untouched.
        stopWatching();
        restoreAll();
        return;
    }

    apply(currentMultiplier);
    startWatching();
}
