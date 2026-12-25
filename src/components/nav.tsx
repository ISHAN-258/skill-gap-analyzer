"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "./lang";

function Links() {
  const path = usePathname();
  const t = useT();
  const items = [
    ["/dashboard", t("Dashboard", "डैशबोर्ड")], ["/resume", t("Resume & Skills", "रिज़्यूमे और स्किल")], ["/jobs", t("Job Explorer", "जॉब खोजें")],
    ["/gap", t("Skill Gap", "स्किल गैप")], ["/roadmap", t("Roadmap", "रोडमैप")], ["/practice", t("Quiz & Interview", "क्विज़ और इंटरव्यू")],
    ["/compare", t("Compare Jobs", "जॉब तुलना")], ["/saved", t("Saved Analyses", "सेव नतीजे")], ["/college", t("College Batch", "कॉलेज बैच")],
    ["/profile", t("Profile", "प्रोफ़ाइल")], ["/settings", t("Settings", "सेटिंग")],
  ];
  return (
    <ul className="space-y-1">
      {items.map(([href, name]) => {
        const on = path === href || path.startsWith(`${href}/`);
        return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center rounded-lg px-3 font-medium ${on ? "bg-tint font-semibold text-brand-ink" : "hover:bg-tint"}`}>{name}</Link></li>;
      })}
    </ul>
  );
}

export function SideNav() {
  const t = useT();
  return <nav aria-label={t("Main menu", "मुख्य मेनू")} className="no-print sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 overflow-y-auto border-r border-line bg-card p-3 lg:block"><Links /></nav>;
}

export function PhoneNav() {
  const t = useT();
  const path = usePathname();
  // the key closes the menu after a page change
  return (
    <details key={path} className="group lg:hidden">
      <summary className="flex min-h-11 list-none items-center rounded-lg border border-line px-3 font-semibold [&::-webkit-details-marker]:hidden">{t("Menu", "मेनू")}</summary>
      <nav aria-label={t("Main menu", "मुख्य मेनू")} className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-card p-3 shadow-lg"><Links /></nav>
    </details>
  );
}
