import type { Metadata } from "next";
import { connection } from "next/server";
import { Icon } from "@/components/icon";
import { PageHead } from "@/components/ui";
import { siteUrl } from "@/lib/env";
import { getT } from "@/lib/prefs";
import { checkSetup } from "@/lib/setup-check";
import { CopySql } from "./copy-sql";

export const metadata: Metadata = { title: "Setup check", robots: { index: false } };
export const maxDuration = 60;

export default async function SetupPage() {
  await connection();
  const t = await getT();
  const s = await checkSetup();
  const rows: [string, boolean, string][] = [
    [t("Database and login (Supabase)", "डेटाबेस और लॉग इन (Supabase)"), s.supabase === "ok", {
      ok: t("Connected, and the tables are ready.", "जुड़ गया, टेबल भी तैयार हैं।"),
      missing: `${t("This deployment does not have:", "इस deployment में ये नहीं हैं:")} ${s.missing.join(", ")}. ${t("Add them in Vercel for Production, then redeploy.", "Vercel में Production के लिए डालें, फिर redeploy करें।")}`,
      url: t("SUPABASE_URL did not answer. It should look like https://abcd.supabase.co", "SUPABASE_URL से जवाब नहीं आया। वह https://abcd.supabase.co जैसा होना चाहिए।"),
      paused: t("Supabase is not answering. Open its dashboard and check that the project is not paused.", "Supabase जवाब नहीं दे रहा। Dashboard में देखें कि प्रोजेक्ट paused तो नहीं।"),
      anon: t("Supabase did not accept SUPABASE_ANON_KEY.", "Supabase ने SUPABASE_ANON_KEY नहीं मानी।"),
      service: t("Supabase did not accept SUPABASE_SERVICE_ROLE_KEY.", "Supabase ने SUPABASE_SERVICE_ROLE_KEY नहीं मानी।"),
      swapped: t("SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are the wrong way round, or one is used twice.", "SUPABASE_ANON_KEY और SUPABASE_SERVICE_ROLE_KEY उलटी लगी हैं, या एक ही दो बार लगी है।"),
      sql: t("The keys work, but the tables are missing or old. Run supabase/setup.sql in the Supabase SQL Editor.", "Keys सही हैं, पर टेबल नहीं हैं या पुरानी हैं। Supabase के SQL Editor में supabase/setup.sql चलाएँ।"),
    }[s.supabase]],
    [t("New accounts", "नए खाते"), s.emails === "off", {
      off: t("People can sign up and go straight in.", "लोग खाता बनाकर सीधे अंदर जा सकते हैं।"),
      confirm: t("Supabase sends a confirm email first, and its free sender allows only a few. For a demo, turn off Confirm email under Authentication, Sign In / Providers, Email.", "Supabase पहले पक्का करने का ईमेल भेजता है, और मुफ़्त में बहुत कम भेजता है। डेमो के लिए Authentication, Sign In / Providers, Email में Confirm email बंद करें।"),
      closed: t("Sign-up is turned off in Supabase.", "Supabase में नए खाते बंद हैं।"),
      unknown: t("Checked after the database works.", "डेटाबेस चलने के बाद जाँचा जाएगा।"),
    }[s.emails]],
    [t("AI analysis (Gemini)", "AI जाँच (Gemini)"), s.ai === null, s.ai === null ? t("Gemini answered.", "Gemini ने जवाब दिया।") : {
      off: t("This deployment does not have GEMINI_API_KEY.", "इस deployment में GEMINI_API_KEY नहीं है।"),
      key: t("Google did not accept GEMINI_API_KEY.", "Google ने GEMINI_API_KEY नहीं मानी।"),
      limit: t("The key works, but its free limit is used up for now.", "Key सही है, पर मुफ़्त सीमा अभी पूरी हो गई है।"),
      down: t("Gemini did not answer. Try again in a few minutes.", "Gemini ने जवाब नहीं दिया। कुछ मिनट बाद देखें।"),
    }[s.ai]],
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageHead title={t("Setup check", "सेटअप की जाँच")} text={t("For the site owner. It shows only whether things work, never a key.", "साइट के मालिक के लिए। सिर्फ़ यह दिखता है कि क्या चल रहा है, key कभी नहीं।")} />
      <ul className="space-y-4">{rows.map(([name, ok, text], i) => (
        <li key={name} className="part flex gap-4"><span className={`grid size-11 shrink-0 place-items-center rounded-xl font-extrabold ${ok ? "bg-good-bg text-good" : "bg-warn-bg text-warn"}`}>{ok ? <Icon name="check" /> : "!"}</span>
          <div className="min-w-0"><h2>{name}: {ok ? t("working", "चल रहा है") : t("not ready", "तैयार नहीं")}</h2><p className="break-words">{text}</p>{i === 0 && s.supabase === "sql" && <CopySql />}</div></li>
      ))}</ul>
      <p className="mt-6 break-words text-soft">{t("In Supabase, Authentication, URL Configuration: Site URL", "Supabase, Authentication, URL Configuration में: Site URL")} <b>{siteUrl()}</b>, {t("Redirect URL", "Redirect URL")} <b>{siteUrl()}/auth/callback</b></p>
    </div>
  );
}
