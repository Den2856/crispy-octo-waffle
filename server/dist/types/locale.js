export const supportedLocales = ["ru", "en"];
export function isLocale(value) {
    return supportedLocales.includes(value);
}
export function resolveLocale(value) {
    if (typeof value === "string" && isLocale(value)) {
        return value;
    }
    return "ru";
}
