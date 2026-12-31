import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { Tags } from "@/components/ui";
import { TryJob } from "@/components/try-job";
import { ROLES } from "@/lib/data/roles";
import { SKILL } from "@/lib/data/skills";
import { getT } from "@/lib/prefs";

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const t = await getT();
  const journey: [IconName, string][] = [["resume", t("Resume", "रिज़्यूमे")], ["spark", t("AI analysis", "AI जाँच")], ["gap", t("Skill gaps", "स्किल की कमी")], ["road", t("Roadmap", "रोडमैप")], ["jobs", t("Dream job", "मनचाही जॉब")]];
  const steps = [
    [t("Upload resume", "रिज़्यूमे दें"), t("PDF, Word file or phone photo. It becomes plain Markdown text on your own device.", "PDF, Word फ़ाइल या फ़ोन की फ़ोटो। आपके ही डिवाइस पर उसका Markdown टेक्स्ट बनता है।")],
    [t("AI analysis", "AI जाँच"), t("Gemini reads the text for skills, projects, experience and education. Fixed rules give the score.", "Gemini टेक्स्ट से स्किल, प्रोजेक्ट, अनुभव और शिक्षा पढ़ता है। अंक तय नियमों से मिलते हैं।")],
    [t("Pick a job", "जॉब चुनें"), t(`Choose from ${ROLES.length} roles. With an account you can also paste any job description.`, `${ROLES.length} जॉब में से चुनें। खाता हो तो कोई भी जॉब विवरण पेस्ट कर सकते हैं।`)],
    [t("Get your roadmap", "रोडमैप पाएँ"), t("See what is missing and learn it in the right order, week by week.", "देखें क्या बाकी है और उसे सही क्रम में, हफ़्ते दर हफ़्ते सीखें।")],
  ];
  const features: [IconName, string, string][] = [
    ["upload", t("Smart resume parsing", "रिज़्यूमे पढ़ना"), t("Reads normal PDFs, scanned PDFs, Word files and photos.", "सामान्य PDF, स्कैन PDF, Word फ़ाइल और फ़ोटो पढ़ता है।")],
    ["gap", t("Skill gap detection", "स्किल की कमी"), t("Every skill of the job is marked have, partial or missing.", "जॉब के हर स्किल पर लिखा है: है, आधा या नहीं है।")],
    ["road", t("Personalised roadmap", "अपना रोडमैप"), t("Only your gaps, with a guide and a small project for each.", "सिर्फ़ आपकी कमियाँ, हर एक की गाइड और छोटा प्रोजेक्ट।")],
    ["chart", t("Job readiness score", "तैयारी का अंक"), t("A skill used in a project counts more than one you only list.", "प्रोजेक्ट में लिया स्किल, सिर्फ़ लिखे स्किल से ज़्यादा गिना जाता है।")],
    ["spark", t("Career guidance", "करियर सलाह"), t("Shows the jobs that already suit your skills best.", "आपके स्किल से सबसे ज़्यादा मिलती जॉब दिखाता है।")],
    ["chat", t("Interview confidence", "इंटरव्यू की तैयारी"), t("Quizzes and interview questions for your job, with an account.", "खाते के साथ, आपकी जॉब के क्विज़ और इंटरव्यू सवाल।")],
  ];
  const faq = [
    [t("Does it cost anything?", "क्या पैसे लगते हैं?"), t("No.", "नहीं।")],
    [t("Do you keep my resume?", "क्या आप मेरा रिज़्यूमे रखते हैं?"), t("No. The file stays on your device. Its text is sent once to be analysed. Without login nothing is saved. With an account we save the marks, skills, short notes from the analysis and the file name.", "नहीं। फ़ाइल आपके डिवाइस पर रहती है। टेक्स्ट एक बार जाँचने के लिए जाता है। बिना लॉग इन कुछ सेव नहीं होता। खाते में अंक, स्किल, जाँच की छोटी बातें और फ़ाइल का नाम सेव होता है।")],
    [t("Does a high match mean I will get the job?", "क्या ज़्यादा मिलान मतलब नौकरी पक्की?"), t("No. It means your skills agree with a hand-made list for that role.", "नहीं। इसका मतलब है कि आपके स्किल उस जॉब की हाथ से बनी सूची से मिलते हैं।")],
    [t("Can my teacher see my result?", "क्या मेरे टीचर मेरा नतीजा देख सकते हैं?"), t("Not by name. If you join a college batch, the teacher sees totals, and only from 5 students up.", "नाम से नहीं। कॉलेज बैच में जुड़ें तो टीचर को सिर्फ़ जोड़ दिखता है, वह भी 5 छात्रों से।")],
  ];
  return (
    <>
      {(await searchParams).deleted && <p role="status" className="bg-tint p-4 text-center font-semibold">{t("Your account and its data were deleted.", "आपका खाता और उसका डेटा मिटा दिया गया।")}</p>}
      <section className="hero"><div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <div>
          <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl">{t("Turn your resume into your", "अपने रिज़्यूमे को बनाएँ")} <span className="text-brand-ink">{t("career roadmap", "करियर का रोडमैप")}</span></h1>
          <p className="mt-5 max-w-xl text-xl text-soft">{t("Upload your resume, choose your dream job, and see the exact skills and projects you still need.", "रिज़्यूमे दें, मनचाही जॉब चुनें, और देखें कि कौन-से स्किल और प्रोजेक्ट अभी बाकी हैं।")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn px-7 text-lg" href="/analyze">{t("Analyze my resume", "मेरा रिज़्यूमे जाँचें")}<Icon name="spark" /></Link>
            <Link className="btn-quiet px-7 text-lg" href="#jobs">{t("Explore jobs", "जॉब देखें")}</Link>
          </div>
        </div>
        <div className="part shadow-lg sm:p-8">
          <h2>{t("Your career journey starts here", "आपका सफ़र यहाँ से शुरू")}</h2>
          <ol className="mt-5">{journey.map(([icon, name], i) => (
            <li key={name} className="flex gap-4">
              <span className="flex flex-col items-center"><span className={i === 4 ? "num size-12" : "chip size-12"}><Icon name={icon} className="size-6" /></span>{i < 4 && <span className="my-1 h-5 w-0.5 bg-line" />}</span>
              <span className="pt-2.5 text-lg font-bold">{i + 1}. {name}</span>
            </li>
          ))}</ol>
        </div>
      </div></section>

      <section id="how" className="border-y border-line bg-card py-14"><div className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl font-extrabold">{t("How it works", "कैसे काम करता है")}</h2>
        <ol className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([name, text], i) => <li key={name}><span className="num">{i + 1}</span><h3 className="mt-3 text-lg">{name}</h3><p className="text-soft">{text}</p></li>)}</ol>
      </div></section>

      <section className="mx-auto max-w-6xl px-4 pt-14" aria-labelledby="try">
        <h2 id="try" className="text-3xl font-extrabold">{t("Try the score now", "अंक अभी आज़माएँ")}</h2>
        <p className="mt-1 mb-5 text-soft">{t("No resume needed. Choose a job and tap what you know.", "रिज़्यूमे नहीं चाहिए। जॉब चुनें और जो आता है उस पर टैप करें।")}</p>
        <TryJob />
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-extrabold">{t("Everything you need to get job-ready", "जॉब के लिए तैयार होने का पूरा साथ")}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(([icon, name, text]) => <li key={name} className="part flex gap-4 sm:block"><span className="chip"><Icon name={icon} /></span><div><h3 className="text-lg sm:mt-3">{name}</h3><p className="text-soft">{text}</p></div></li>)}</ul>
      </section>

      <section id="jobs" className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-extrabold">{t(`${ROLES.length} jobs to explore`, `${ROLES.length} जॉब देखें`)}</h2>
        <p className="mt-1 text-soft">{t("Open one to see the result of a made-up student.", "किसी को खोलें और एक काल्पनिक छात्र का नतीजा देखें।")}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{ROLES.map((r) => (
          <li key={r.id} className="part flex flex-col">
            <div className="flex items-start justify-between gap-3"><h3 className="text-lg leading-snug">{r.name}</h3><span className="tag shrink-0">{r.category}</span></div>
            <p className="text-soft">{r.level}</p><p className="mt-2 mb-3 grow">{r.about}</p>
            <Tags list={r.needs.slice(0, 3).map((n) => SKILL[n.id].name)} />
            <Link className="btn-quiet mt-4" href={`/demo?role=${r.id}`} aria-label={`${t("See sample", "नमूना देखें")}: ${r.name}`}>{t("See sample", "नमूना देखें")}</Link>
          </li>
        ))}</ul>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 pt-16">
        <h2 className="text-3xl font-extrabold">{t("Questions", "सवाल-जवाब")}</h2>
        <div className="mt-5 space-y-3">{faq.map(([q, a]) => <details key={q} className="rounded-2xl border border-line bg-card px-5"><summary className="py-4 text-lg font-bold">{q}</summary><p className="pb-5">{a}</p></details>)}</div>
      </section>
    </>
  );
}
