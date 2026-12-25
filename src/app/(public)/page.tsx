import Link from "next/link";
import { ROLES, ROLE } from "@/lib/data/roles";
import { missingKeys } from "@/lib/env";
import { analyse, type Held } from "@/lib/match";
import { getT } from "@/lib/prefs";

/** The hero picture uses the real calculation on a made-up student. */
function demoSteps() {
  const start: Held[] = ["html", "css", "javascript", "git"].map((id) => ({ id, proof: "project" }));
  const learn = [["react", "React"], ["restapi", "REST APIs"], ["responsive", "Responsive"]];
  return [
    { name: "", value: Math.round(analyse(start, ROLE.frontend.needs).match) },
    ...learn.map(([, name], i) => ({
      name, value: Math.round(analyse([...start, ...learn.slice(0, i + 1).map(([id]) => ({ id, proof: "project" as const }))], ROLE.frontend.needs).match),
    })),
  ];
}

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const t = await getT();
  const missing = missingKeys();
  const path = demoSteps();
  const y = (value: number) => 215 - value * 1.9;
  const steps = [
    [t("Add your resume", "रिज़्यूमे दें"), t("PDF, DOCX or a photo. No resume? Type your skills.", "PDF, DOCX या फ़ोटो। नहीं है तो स्किल लिखें।")],
    [t("Check your skills", "स्किल जाँचें"), t("Remove what is wrong and add what was missed.", "गलत हटाएँ और छूटा हुआ जोड़ें।")],
    [t("Pick a job", "जॉब चुनें"), t(`Choose from ${ROLES.length} roles or paste any job description.`, `${ROLES.length} जॉब में से चुनें या कोई भी विवरण पेस्ट करें।`)],
    [t("Follow the roadmap", "रोडमैप पर चलें"), t("Learn in the right order, before your placement date.", "प्लेसमेंट की तारीख से पहले, सही क्रम में सीखें।")],
  ];
  const features = [
    [t("Proof, not just claims", "सिर्फ़ दावा नहीं, सबूत"), t("A skill you only list counts less than one you used in a project. Pass its quiz and it counts in full.", "सिर्फ़ लिखा स्किल कम गिना जाता है। प्रोजेक्ट में लिया हो तो ज़्यादा, और क्विज़ पास हो तो पूरा।")],
    [t("What if I learn this?", "अगर ये सीख लूँ तो?"), t("See which skill raises your match most for the least time.", "देखें कि कम समय में कौन-सा स्किल सबसे ज़्यादा फ़ायदा देगा।")],
    [t("Any job description", "कोई भी जॉब विवरण"), t("Paste a real vacancy and see your gap for that exact job.", "असली वैकेंसी पेस्ट करें और उसी जॉब की कमी देखें।")],
    [t("A plan for your date", "आपकी तारीख का प्लान"), t("Give your deadline and daily hours. What will not fit is shown honestly.", "तारीख और रोज़ के घंटे दें। जो नहीं हो पाएगा, वह साफ़ दिखेगा।")],
    [t("Interview practice", "इंटरव्यू अभ्यास"), t("Questions for your job and a checklist of what a good answer covers.", "आपकी जॉब के सवाल और अच्छे जवाब की सूची।")],
    [t("For the whole class", "पूरी क्लास के लिए"), t("A teacher sees which skills a batch lacks, never who lacks them.", "टीचर को बैच की कमियाँ दिखती हैं, किसी का नाम नहीं।")],
  ];
  const faq = [
    [t("Is it free?", "क्या यह मुफ़्त है?"), t("Yes. There is nothing to pay.", "हाँ। कुछ भी देना नहीं है।")],
    [t("Is my resume stored?", "क्या मेरा रिज़्यूमे रखा जाता है?"), t("No. The file is read on your device. Its text is sent to be marked. Only the marks, skills, project titles and file name are saved.", "नहीं। फ़ाइल आपके डिवाइस पर ही पढ़ी जाती है। टेक्स्ट जाँचने के लिए भेजा जाता है। सिर्फ़ अंक, स्किल, प्रोजेक्ट के नाम और फ़ाइल का नाम सेव होता है।")],
    [t("Does a high match mean I will get the job?", "क्या ज़्यादा मिलान मतलब नौकरी पक्की?"), t("No. It means your skills agree with a hand-made list for that role.", "नहीं। इसका मतलब है कि आपके स्किल उस जॉब की हाथ से बनी सूची से मिलते हैं।")],
    [t("Which resumes can it read?", "कौन-से रिज़्यूमे पढ़ता है?"), t("English resumes in PDF, DOCX, JPG, PNG or WebP, up to 10 MB.", "अंग्रेज़ी रिज़्यूमे: PDF, DOCX, JPG, PNG या WebP, 10 MB तक।")],
  ];
  return (
    <>
      {(await searchParams).deleted && <p role="status" className="bg-tint p-4 text-center font-semibold">{t("Your account and its data were deleted.", "आपका खाता और उसका डेटा मिटा दिया गया।")}</p>}
      {missing.length > 0 && (
        <section className="border-b border-line bg-tint px-4 py-5"><div className="mx-auto max-w-6xl">
          <h2>{t("Setup is not finished", "सेटअप पूरा नहीं है")}</h2>
          <p className="break-words">{t("Login stays off until the site owner adds these environment variables in Vercel and redeploys:", "जब तक साइट का मालिक Vercel में ये variables डालकर redeploy नहीं करता, लॉग इन बंद है:")} <b>{missing.join(", ")}</b>. {t("The README explains each one. The demo works now.", "README में हर एक समझाया है। डेमो अभी चलता है।")}</p>
        </div></section>
      )}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.15fr_1fr] lg:py-20">
        <div>
          <h1 className="text-[2.6rem] leading-[1.05] font-extrabold sm:text-6xl">{t("Turn your resume into your", "अपने रिज़्यूमे को बनाएँ")} <span className="text-brand-ink">{t("career roadmap", "करियर का रोडमैप")}</span></h1>
          <p className="mt-5 max-w-xl text-xl text-soft">{t("See which skills a job needs, which you have, and what to learn first.", "जानें कि जॉब को कौन-से स्किल चाहिए, आपके पास क्या है और पहले क्या सीखना है।")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn px-7 text-lg" href="/signup">{t("Create free account", "मुफ़्त खाता बनाएँ")}</Link>
            <Link className="btn-quiet px-7 text-lg" href="/demo">{t("See the demo", "डेमो देखें")}</Link>
          </div>
        </div>
        <figure className="card">
          <figcaption className="flex justify-between gap-3 font-bold"><span>Frontend Developer</span><span className="tag">{t("Demo data", "डेमो डेटा")}</span></figcaption>
          <svg viewBox="0 8 396 134" className="mt-4 w-full" role="img" aria-label={path.map((p) => `${p.name || t("Today", "आज")}: ${p.value}%`).join(", ")}>
            <path d={path.map((p, i) => `${i ? "V" : "M8 "}${y(p.value)}H${(i + 1) * 98}`).join("")} fill="none" stroke="var(--brand)" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
            {path.map((p, i) => <g key={p.name}><text x={i * 98 + 8} y={y(p.value) - 14} fontSize="25" fontWeight="700" fill="var(--ink)">{p.value}%</text><text x={i * 98 + 8} y={y(p.value) + 24} fontSize="17" fill="var(--soft)">{p.name ? `+ ${p.name}` : t("Today", "आज")}</text></g>)}
          </svg>
        </figure>
      </section>
      <section id="how" className="border-y border-line bg-card py-14"><div className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl">{t("How it works", "कैसे काम करता है")}</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([name, text], i) => <li key={name} className="border-t-4 border-brand pt-4"><h3 className="text-lg">{i + 1}. {name}</h3><p className="text-soft">{text}</p></li>)}
        </ol>
      </div></section>
      <section id="features" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl">{t("What you get", "आपको क्या मिलता है")}</h2>
        <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{features.map(([name, text]) => <div key={name}><dt className="text-lg font-bold">{name}</dt><dd className="text-soft">{text}</dd></div>)}</dl>
      </section>
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-8">
        <h2 className="text-3xl">{t("Questions", "सवाल-जवाब")}</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">{faq.map(([q, a]) => <details key={q}><summary className="py-4 text-lg font-bold">{q}</summary><p className="pb-4 text-soft">{a}</p></details>)}</div>
      </section>
    </>
  );
}
