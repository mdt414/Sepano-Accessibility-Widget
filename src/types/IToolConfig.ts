export default interface IToolConfig {
    id?: string,
    selector?: string,
    childrenSelector?: string[],
    styles?: Record<string, unknown>,
    css?: string,
    enable?: boolean,
    /** Keep the tool's styles off the widget's own elements. Defaults to true. */
    excludeWidget?: boolean
}
