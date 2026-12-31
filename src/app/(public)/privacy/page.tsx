import type { Metadata } from "next";
import { getT } from "@/lib/prefs";

export const metadata: Metadata = { title: "Privacy" };

export default async function Privacy() {
  const t = await getT();
  const parts = [
    [t("What is saved", "क्या सेव होता है"), t("Your name, email, education, skills, GitHub username, resume file name, marks, project titles and short notes from the analysis, chosen jobs, roadmap progress and quiz scores. Your password is kept only as a hash.", "आपका नाम, ईमेल, शिक्षा, स्किल, GitHub यूज़रनेम, रिज़्यूमे की फ़ाइल का नाम, अंक, प्रोजेक्ट के नाम और जाँच की छोटी बातें, चुनी जॉब, प्रगति और क्विज़ के अंक। पासवर्ड सिर्फ़ hash रूप में रहता है।")],
    [t("What is not saved", "क्या सेव नहीं होता"), t("Your resume file, its full text, and job descriptions you paste.", "रिज़्यूमे की फ़ाइल, उसका पूरा टेक्स्ट, और पेस्ट किया हुआ जॉब विवरण।")],
    [t("Who else gets data", "और किसे जाता है"), t("The site runs on Vercel and Supabase. While the 'Analyse with Gemini' box is ticked, your resume text without email, phone and links goes to Google Gemini. Your name may still be in that text. Without an account the result is not saved at all. Interview answers go there only when you press the AI button. On a free key Google may use such text to improve its products.", "साइट Vercel और Supabase पर चलती है। 'Gemini से जाँचें' वाला बॉक्स टिक हो तो रिज़्यूमे का टेक्स्ट (बिना ईमेल, फ़ोन, लिंक) Google Gemini को जाता है। उसमें आपका नाम रह सकता है। बिना खाते के नतीजा कहीं सेव नहीं होता। इंटरव्यू के जवाब सिर्फ़ AI बटन दबाने पर जाते हैं। मुफ़्त key पर Google यह टेक्स्ट अपने प्रोडक्ट सुधारने में ले सकता है।")],
    [t("College batches", "कॉलेज बैच"), t("If you join one, its teacher sees totals for the batch, from 5 students up. Your name and own result are not shown.", "जुड़ने पर टीचर को सिर्फ़ बैच का जोड़ दिखता है, वह भी 5 छात्रों से। आपका नाम या नतीजा नहीं दिखता।")],
    [t("Your control", "आपका अधिकार"), t("In Settings you can download your data or delete the account with everything in it.", "Settings में आप अपना डेटा डाउनलोड कर सकते हैं या पूरा खाता मिटा सकते हैं।")],
  ];
  return <div className="mx-auto max-w-2xl px-4 py-10"><h1>{t("Privacy", "निजता")}</h1>{parts.map(([h, p]) => <section key={h} className="mt-6"><h2>{h}</h2><p>{p}</p></section>)}</div>;
}
