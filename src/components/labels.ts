import type { T } from "@/lib/i18n";
import type { Level, Proof, Status } from "@/lib/match";
import type { CategoryKey, TipKey } from "@/lib/resume";

export const statusName = (t: T, s: Status) => ({ matched: t("Have", "है"), partial: t("Partial", "आधा"), missing: t("Missing", "नहीं है") })[s];
export const proofName = (t: T, p: Proof) => ({ claimed: t("Only listed", "सिर्फ़ लिखा है"), project: t("Used in work", "काम में लिया"), quiz: t("Quiz passed", "क्विज़ पास") })[p];
export const weightName = (t: T, w: number) => (w >= 3 ? t("Must have", "ज़रूरी") : w >= 2 ? t("Important", "अहम") : t("Good to have", "हो तो अच्छा"));
export const levelName = (t: T, l: Level) => ({ beginner: t("Beginner", "शुरुआती"), intermediate: t("Intermediate", "ठीक-ठाक"), advanced: t("Advanced", "माहिर") })[l];
export const categoryName = (t: T, c: CategoryKey) => ({
  skills: t("Skills", "स्किल"), projects: t("Projects", "प्रोजेक्ट"), experience: t("Experience", "अनुभव"),
  education: t("Education", "शिक्षा"), certifications: t("Certifications", "सर्टिफ़िकेट"), quality: t("Resume quality", "रिज़्यूमे की गुणवत्ता"),
})[c];
export const categoryRule = (t: T, c: CategoryKey) => ({
  skills: t("10% for each known skill, up to 10", "हर स्किल पर 10%, 10 तक"),
  projects: t("Half for a project section, half for naming 2 tools in it", "आधे प्रोजेक्ट भाग के, आधे उसमें 2 टूल लिखने के"),
  experience: t("An experience, internship or volunteer section", "अनुभव, इंटर्नशिप या सेवा का भाग"),
  education: t("An education section or a degree", "शिक्षा का भाग या डिग्री"),
  certifications: t("At least one certificate", "कम से कम एक सर्टिफ़िकेट"),
  quality: t("20% each: email, phone, link, numbers, length", "20% हर एक: ईमेल, फ़ोन, लिंक, आँकड़े, लंबाई"),
})[c];
export const tipText = (t: T, k: TipKey, good: boolean) => {
  const all: Record<TipKey, [string, string]> = {
    skills: [t("Lists 10 or more skills", "10 या ज़्यादा स्किल लिखे हैं"), t("List more of the skills you really have", "जो स्किल सच में आते हैं, वे और लिखें")],
    projects: [t("Has a project section", "प्रोजेक्ट का भाग है"), t("Add a Projects section with 2 or 3 projects", "2-3 प्रोजेक्ट वाला Projects भाग जोड़ें")],
    projectTech: [t("Projects name the tools used", "प्रोजेक्ट में टूल लिखे हैं"), t("Name the tools you used in each project", "हर प्रोजेक्ट में लिए गए टूल लिखें")],
    experience: [t("Shows experience", "अनुभव दिखता है"), t("Add an internship, freelance or volunteer work", "इंटर्नशिप, फ़्रीलांस या सेवा का काम जोड़ें")],
    education: [t("Shows education", "शिक्षा लिखी है"), t("Add an Education section", "Education भाग जोड़ें")],
    certifications: [t("Has a certificate", "सर्टिफ़िकेट है"), t("Add a certificate; many are free", "कोई सर्टिफ़िकेट जोड़ें; कई मुफ़्त हैं")],
    email: [t("Has an email", "ईमेल है"), t("Add your email", "अपना ईमेल जोड़ें")],
    phone: [t("Has a phone number", "फ़ोन नंबर है"), t("Add your phone number", "अपना फ़ोन नंबर जोड़ें")],
    links: [t("Links to your work", "आपके काम का लिंक है"), t("Add your GitHub, LinkedIn or portfolio link", "GitHub, LinkedIn या पोर्टफ़ोलियो लिंक जोड़ें")],
    numbers: [t("Shows results in numbers", "नतीजे आँकड़ों में हैं"), t("Show results in numbers, such as \"used by 50 students\"", "नतीजे आँकड़ों में लिखें, जैसे \"50 छात्रों ने इस्तेमाल किया\"")],
    length: [t("Good length", "लंबाई ठीक है"), t("Keep it between 150 and 900 words", "150 से 900 शब्द रखें")],
  };
  return all[k][good ? 0 : 1];
};
