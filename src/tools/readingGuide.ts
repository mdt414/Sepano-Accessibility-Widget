import template from "./readingGuide.html";
import css from "./readingGuide.css";
import addStylesheet from "@/utils/addStylesheet";

export default function readingGuide(enable = false) {
    let guide = document.querySelector('.asw-rg-container');

    if (enable) {
        if (!guide) {
            guide = document.createElement("div");
            guide.classList.add('asw-rg-container');
            guide.setAttribute('aria-hidden', 'true');
            // Styles go in <head>: a <style> inside <div> fails W3C markup validation.
            addStylesheet({ id: "asw-rg-style", css });
            guide.innerHTML = template;

            const rgTop = guide.querySelector<HTMLElement>('.asw-rg-top')!;
            const rgBottom = guide.querySelector<HTMLElement>('.asw-rg-bottom')!;
            const margin = 20;

            // pointermove covers mouse, pen and touch dragging.
            window.__asw__onScrollReadableGuide = (event: PointerEvent) => {
                rgTop.style.height = `${Math.max(event.clientY - margin, 0)}px`;
                rgBottom.style.height = `${Math.max(window.innerHeight - event.clientY - (margin * 2), 0)}px`;
            };

            document.addEventListener('pointermove', window.__asw__onScrollReadableGuide, { passive: true });

            document.body.appendChild(guide);
        }
    } else {
        guide?.remove();
        document.getElementById("asw-rg-style")?.remove();

        if (window.__asw__onScrollReadableGuide) {
            document.removeEventListener('pointermove', window.__asw__onScrollReadableGuide);
            delete window.__asw__onScrollReadableGuide;
        }
    }
}
