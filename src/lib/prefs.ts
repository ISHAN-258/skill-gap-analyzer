import "server-only";
import { cookies } from "next/headers";
import { makeT, type Lang } from "./i18n";

export async function getPrefs() {
  const jar = await cookies();
  const lang: Lang = jar.get("lang")?.value === "hi" ? "hi" : "en";
  return { lang, dark: jar.get("theme")?.value === "dark", t: makeT(lang) };
}
export const getT = async () => (await getPrefs()).t;
