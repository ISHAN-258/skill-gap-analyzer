import Link from "next/link";
import { TryStone } from "@/components/try-stone";
import { ROLES } from "@/lib/data/roles";
import { missingKeys } from "@/lib/env";
import { analyse, hoursLeft } from "@/lib/match";
import { getT } from "@/lib/prefs";

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const t = await getT();
  const open = !missingKeys().length;
  const board = ROLES.map((r) => ({ id: r.id, name: r.name, hours: hoursLeft(analyse([], r.needs).items) })).sort((a, b) => a.hours - b.hours);
  const steps = [
    t("Give your resume as a PDF, Word file or phone photo. It is read on your own device. No resume? Type your skills.", "रिज़्यूमे PDF, Word फ़ाइल या फ़ोन की फ़ोटो में दें। वह आपके ही डिवाइस पर पढ़ा जाता है। नहीं है तो स्किल लिखें।"),
    t("Choose one of the jobs above, or paste a real vacancy from any site.", "ऊपर की कोई जॉब चुनें, या किसी भी साइट से असली वैकेंसी पेस्ट करें।"),
    t("Tell us your placement date and daily hours. Skills that will not fit before that date are marked.", "प्लेसमेंट की तारीख और रोज़ के घंटे बताएँ। जो स्किल तब तक नहीं हो पाएँगे, उन पर निशान लगता है।"),
    t("Learn in order, take a 5-question quiz for each skill, and practise the interview questions for that job.", "क्रम से सीखें, हर स्किल का 5 सवाल का क्विज़ दें, और उस जॉब के इंटरव्यू सवालों का अभ्यास करें।"),
  ];
  const proof = [
    [t("You only listed it", "सिर्फ़ लिखा है"), "60%"],
    [t("You used it in a project, or your GitHub shows it", "प्रोजेक्ट में लिया है, या आपके GitHub पर दिखता है"), "80%"],
    [t("You passed its quiz here", "यहाँ उसका क्विज़ पास किया है"), "100%"],
  ];
  const faq = [
    [t("Does it cost anything?", "क्या पैसे लगते हैं?"), t("No.", "नहीं।")],
    [t("Do you keep my resume?", "क्या आप मेरा रिज़्यूमे रखते हैं?"), t("No. The file stays on your device. Its text is sent once to be marked. We save the marks, the skills, project titles and the file name.", "नहीं। फ़ाइल आपके डिवाइस पर रहती है। टेक्स्ट एक बार जाँचने के लिए भेजा जाता है। हम अंक, स्किल, प्रोजेक्ट के नाम और फ़ाइल का नाम सेव करते हैं।")],
    [t("Where do the skill lists and hours come from?", "स्किल की सूची और घंटे कहाँ से आए?"), t("We wrote them by hand. They are a guide, not live job data.", "हमने हाथ से लिखे हैं। ये मार्गदर्शन हैं, लाइव जॉब डेटा नहीं।")],
    [t("Can my teacher see my result?", "क्या मेरे टीचर मेरा नतीजा देख सकते हैं?"), t("Not by name. If you join a college batch, the teacher sees totals, and only from 5 students up.", "नाम से नहीं। कॉलेज बैच में जुड़ें तो टीचर को सिर्फ़ जोड़ दिखता है, वह भी 5 छात्रों से।")],
  ];
  return (
    <>
      {(await searchParams).deleted && <p role="status" className="bg-tint p-4 text-center font-semibold">{t("Your account and its data were deleted.", "आपका खाता और उसका डेटा मिटा दिया गया।")}</p>}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-12 md:pt-10">
        <TryStone>
          <h1 className="text-[2.35rem] sm:text-6xl lg:text-7xl">{t("How far are you from the job you want?", "जो जॉब चाहिए, उससे आप कितनी दूर हैं?")}</h1>
          <p className="mt-2 md:mt-3 md:text-xl">{t("For students preparing for placements. Mark what you know and read the stone.", "प्लेसमेंट की तैयारी कर रहे छात्रों के लिए। जो आता है उस पर निशान लगाएँ और पत्थर पढ़ें।")}</p>
        </TryStone>
        <p className="mt-7">{open
          ? <Link className="btn w-full text-lg sm:w-auto sm:px-8" href="/signup">{t("Create account and add my resume", "खाता बनाएँ और रिज़्यूमे दें")}</Link>
          : <Link className="btn w-full text-lg sm:w-auto sm:px-8" href="/demo">{t("See a full sample result", "पूरा नमूना नतीजा देखें")}</Link>}</p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14" aria-labelledby="board">
        <div className="sign p-6 sm:p-9">
          <h2 id="board" className="text-3xl">{t("Study hours from zero", "शून्य से पढ़ाई के घंटे")}</h2>
          <ul className="mt-3 gap-x-14 sm:columns-2">
            {board.map((r) => <li key={r.id} className="break-inside-avoid border-b border-white/35"><Link href={`/demo?role=${r.id}`} className="flex min-h-12 items-center justify-between gap-4 font-sign text-[1.4rem] leading-tight font-semibold hover:text-paint focus-visible:outline-white"><span>{r.name}</span><span>{r.hours}</span></Link></li>)}
          </ul>
          <p className="mt-4">{t("Our estimates, if you know nothing yet. Open a job to see a sample student's result for it.", "हमारे अनुमान, अगर अभी कुछ नहीं आता। किसी जॉब पर टैप करके एक नमूना छात्र का नतीजा देखें।")}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-x-14 gap-y-8 px-4 pb-14 md:grid-cols-[1fr_22rem]" aria-labelledby="after">
        <div>
          <h2 id="after" className="text-4xl">{t("From your resume to a plan", "रिज़्यूमे से प्लान तक")}</h2>
          <ol className="mt-4 list-decimal space-y-4 pl-6 text-lg marker:font-sign marker:text-2xl marker:font-semibold">{steps.map((s) => <li key={s} className="pl-2">{s}</li>)}</ol>
          <h2 className="mt-12">{t("Writing a skill down is not the same as knowing it", "स्किल लिख देना और आना, एक बात नहीं")}</h2>
          <table className="mt-2 w-full text-left"><caption className="sr-only">{t("How much a skill counts towards job readiness", "तैयारी में स्किल कितना गिना जाता है")}</caption>
            <tbody>{proof.map(([what, value]) => <tr key={value} className="border-b border-line"><th scope="row" className="py-3 pr-4 font-medium">{what}</th><td className="py-3 text-right font-sign text-3xl leading-none font-semibold">{value}</td></tr>)}</tbody></table>
          <p className="mt-2 text-soft">{t("How much the skill counts towards job readiness.", "जॉब की तैयारी में वह स्किल इतना गिना जाता है।")}</p>
        </div>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image adds inline styles, which the security policy blocks */}
          <img src="/roadmap.webp" width={780} height={1240} loading="lazy" decoding="async" className="w-full border border-line shadow-lg" alt={t("Roadmap page on a phone: a road with milestones for React, Node.js and Express.js, each with weeks, hours and a project", "फ़ोन पर रोडमैप पेज: सड़क किनारे React, Node.js और Express.js के पत्थर, साथ में हफ़्ते, घंटे और प्रोजेक्ट")} />
          <figcaption className="mt-3 text-soft">{t("The roadmap page, with a made-up student.", "रोडमैप पेज, एक काल्पनिक छात्र के साथ।")}</figcaption>
        </figure>
      </section>

      <section className="mx-auto max-w-6xl px-4" aria-labelledby="faq">
        <h2 id="faq" className="text-4xl">{t("Before you ask", "पूछने से पहले")}</h2>
        <dl className="mt-4 grid gap-x-14 gap-y-6 md:grid-cols-2">{faq.map(([q, a]) => <div key={q}><dt className="text-lg font-bold">{q}</dt><dd>{a}</dd></div>)}</dl>
      </section>
    </>
  );
}
