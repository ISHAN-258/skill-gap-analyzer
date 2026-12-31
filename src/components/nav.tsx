"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icon";
import { useT } from "./lang";

function Links() {
  const path = usePathname();
  const t = useT();
  const items: [IconName, string, string][] = [
    ["home", "/dashboard", t("Dashboard", "डैशबोर्ड")], ["resume", "/resume", t("Resume & Skills", "रिज़्यूमे और स्किल")], ["jobs", "/jobs", t("Job Explorer", "जॉब खोजें")],
    ["gap", "/gap", t("Skill Gap", "स्किल गैप")], ["road", "/roadmap", t("Roadmap", "रोडमैप")], ["quiz", "/practice", t("Quiz & Interview", "क्विज़ और इंटरव्यू")],
    ["compare", "/compare", t("Compare Jobs", "जॉब तुलना")], ["saved", "/saved", t("Saved Analyses", "सेव नतीजे")], ["college", "/college", t("College Batch", "कॉलेज बैच")],
    ["user", "/profile", t("Profile", "प्रोफ़ाइल")], ["settings", "/settings", t("Settings", "सेटिंग")],
  ];
  return (
    <ul className="space-y-1">
      {items.map(([icon, href, name]) => {
        const on = path === href || path.startsWith(`${href}/`);
        return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold ${on ? "bg-tint text-brand-ink" : "text-soft hover:bg-tint hover:text-ink"}`}><Icon name={icon} />{name}</Link></li>;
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
