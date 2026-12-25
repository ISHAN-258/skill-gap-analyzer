import { getT } from "@/lib/prefs";

export default async function Loading() {
  const t = await getT();
  return (
    <div role="status" className="space-y-5"><span className="sr-only">{t("Loading…", "खुल रहा है…")}</span>
      <div className="h-9 w-56 animate-pulse rounded-lg bg-line" /><div className="h-40 animate-pulse rounded-xl bg-line" /><div className="h-64 animate-pulse rounded-xl bg-line" />
    </div>
  );
}
