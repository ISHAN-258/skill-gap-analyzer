import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { LangProvider } from "@/components/lang";
import { siteUrl } from "@/lib/env";
import { getPrefs } from "@/lib/prefs";
import "./globals.css";

const latin = localFont({ src: "./anek-latin.woff2", weight: "100 800", variable: "--font-anek" });
const hindi = localFont({
  src: "./anek-devanagari.woff2", weight: "100 800", variable: "--font-anek-hi", preload: false, adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0900-097F, U+200C-200D, U+20B9, U+25CC" }],
});

export function generateMetadata(): Metadata {
  const title = "Skill Gap Analyzer: turn your resume into a career roadmap";
  const description = "Upload your resume, choose a job and see the skills you have, the skills you lack and a week by week plan to learn them.";
  return {
    metadataBase: new URL(siteUrl()), title: { default: title, template: "%s | Skill Gap Analyzer" }, description,
    openGraph: { type: "website", title, description, url: "/", images: [{ url: "/share.png", width: 1200, height: 630, alt: "Skill Gap Analyzer" }] },
    twitter: { card: "summary_large_image" },
  };
}
export const viewport: Viewport = { themeColor: "#4f39d9" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, dark } = await getPrefs();
  return (
    <html lang={lang} className={`${latin.variable} ${hindi.variable} ${dark ? "dark" : ""}`}>
      <body><LangProvider lang={lang}>{children}</LangProvider></body>
    </html>
  );
}
