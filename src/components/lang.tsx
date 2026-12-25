"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { makeT, type Lang } from "@/lib/i18n";

const Context = createContext<Lang>("en");
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <Context.Provider value={lang}>{children}</Context.Provider>;
}
export function useT() {
  const lang = useContext(Context);
  return useMemo(() => makeT(lang), [lang]);
}
