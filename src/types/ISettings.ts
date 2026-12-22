export interface ISettingsStates {
    fontSize?: number,
    contrast?: string | false,
    /** Key of the chosen text colour (see enum/TextColors), or false. */
    'text-color'?: string | false,
    [key: string]: unknown;
}

export interface ISettings {
    lang?: string;
    states: ISettingsStates;
}
