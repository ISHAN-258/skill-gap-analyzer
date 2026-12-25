"use client";
import { useT } from "@/components/lang";

export function PrintButton() {
  const t = useT();
  return <button className="btn" onClick={() => print()}>{t("Save as PDF or print", "PDF बनाएँ या प्रिंट करें")}</button>;
}
