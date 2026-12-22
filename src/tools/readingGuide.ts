import template from "./readingGuide.html";
import css from "./readingGuide.css";
import addStylesheet from "@/utils/addStylesheet";

const MARGIN = 20;
const KEY_STEP = 40;

// Elements that use the arrow keys themselves.
const ARROW_KEY_USERS = 'input, textarea, select, audio, video, iframe, [contenteditable]:not([contenteditable="false"]), [role="listbox"], [role="menu"], [role="menubar"], [role="radiogroup"], [role="slider"], [role="spinbutton"], [role="tablist"], [role="tree"], [role="grid"], [role="combobox"], [role="application"], .asw-container';

let stop: AbortController | undefined;

export default function readingGuide(enable = false) {
    const guide = document.querySelector('.asw-rg-container');

    if (!enable) {
        stop?.abort();
        stop = undefined;
        guide?.remove();
        document.getElementById("asw-rg-style")?.remove();
        return;
    }

    if (guide) {
        return;
    }

    const $guide = document.createElement("div");
    $guide.classList.add('asw-rg-container');
    $guide.setAttribute('aria-hidden', 'true');
    // Styles go in <head>: a <style> inside <div> fails W3C markup validation.
    addStylesheet({ id: "asw-rg-style", css });
    $guide.innerHTML = template;

    const rgTop = $guide.querySelector<HTMLElement>('.asw-rg-top')!;
    const rgBottom = $guide.querySelector<HTMLElement>('.asw-rg-bottom')!;

    let y = 0;
    let movedByKey = true;

    const middle = () => window.innerHeight / 2;

    const moveTo = (value: number) => {
        y = Math.min(Math.max(value, 0), window.innerHeight);
        rgTop.style.height = `${Math.max(y - MARGIN, 0)}px`;
        rgBottom.style.height = `${Math.max(window.innerHeight - y - (MARGIN * 2), 0)}px`;
    };

    /**
     * Without a pointer the strip waits in the middle of the window and the arrow keys
     * scroll the text through it as usual. Where the page cannot scroll any further
     * (its first and last lines), the same keys move the strip instead.
     */
    const onKey = (event: KeyboardEvent) => {
        const direction = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
        if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
            (event.target as Element | null)?.closest?.(ARROW_KEY_USERS)) {
            return;
        }

        const page = document.scrollingElement || document.documentElement;
        const left = direction > 0 ? page.scrollHeight - page.clientHeight - page.scrollTop : page.scrollTop;
        // After a move at one end of the page, come back to the middle before scrolling again.
        const returning = movedByKey && (middle() - y) * direction > 1;

        if (left > 1 && !returning) {
            return;
        }

        event.preventDefault();
        movedByKey = true;
        const next = y + direction * KEY_STEP;
        moveTo(returning && (middle() - next) * direction < 0 ? middle() : next);
    };

    const options = { signal: (stop = new AbortController()).signal, passive: true };

    // Mouse, pen and touch: follow the pointer, or a single tap without dragging (WCAG 2.5.7).
    const onPointer = (event: PointerEvent) => {
        movedByKey = false;
        moveTo(event.clientY);
    };
    document.addEventListener('pointermove', onPointer, options);
    document.addEventListener('pointerdown', onPointer, options);
    document.addEventListener('keydown', onKey, { signal: options.signal });

    // Tab: bring the strip to the element that takes the focus.
    document.addEventListener('focusin', (event) => {
        const el = event.target as HTMLElement;
        if (!el.closest('.asw-container') && el.matches(':focus-visible')) {
            const box = el.getBoundingClientRect();
            movedByKey = false;
            moveTo((box.top + box.bottom) / 2);
        }
    }, options);
    window.addEventListener('resize', () => moveTo(movedByKey ? middle() : y), options);

    moveTo(middle());
    document.body.appendChild($guide);
}
