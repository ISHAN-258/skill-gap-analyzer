import { Empty } from "@/components/ui";
import { getT } from "@/lib/prefs";

export default async function NotFound() {
  const t = await getT();
  return <main className="mx-auto max-w-xl p-4 pt-16"><Empty title={t("This page does not exist", "यह पेज नहीं है")} text={t("The link may be old or typed wrongly.", "लिंक पुराना या गलत हो सकता है।")} href="/" action={t("Go to home page", "होम पेज पर जाएँ")} /></main>;
}
