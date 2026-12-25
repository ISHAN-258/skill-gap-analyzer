export type Lang = "en" | "hi";
export type T = (en: string, hi: string) => string;
export const makeT = (lang: Lang): T => (en, hi) => (lang === "hi" ? hi : en);
