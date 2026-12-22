export interface IMenuButton {
    label: string,
    key: string,
    icon: string
}

export default function renderButtons(buttons: IMenuButton[], btnClass?: string) {
    let _html = '';

    for (let i = buttons.length; i--;) {
        const button = buttons[i];
        // Icons are decorative: the visible label names the button.
        const icon = button.icon.replace('<svg', '<svg aria-hidden="true"');

        _html += `<button class="asw-btn ${btnClass || ''}" type="button" data-key="${button.key}" title="${button.label}" aria-pressed="false">${icon}<span class="asw-translate">${button.label}</span></button>`;
    }

    return _html;
}
