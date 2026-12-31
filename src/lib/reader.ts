/** Reads a resume inside the browser and gives it back as Markdown. Big libraries load only when needed. */
import type { T } from "./i18n";
import { toMarkdown, type Line } from "./markdown";

const MAX_PAGES = 4;
const MAX_SIDE = 2400;
type Say = (message: string) => void;
type Source = HTMLCanvasElement;
/* These two libraries are plain files in public/vendor, so only the used parts are described here. */
type Worker = { recognize(x: Source): Promise<{ data: { text: string } }>; terminate(): void };
type Tesseract = { default: { createWorker(lang: string, mode: number, options: object): Promise<Worker> } };
type Piece = { str?: string; hasEOL?: boolean; transform?: number[]; width?: number; height?: number };
type Page = {
  getTextContent(): Promise<{ items: Piece[] }>;
  getViewport(x: { scale: number }): { width: number; height: number };
  render(x: object): { promise: Promise<void> };
};
type Pdf = { GlobalWorkerOptions: { workerSrc: string }; getDocument(x: object): { promise: Promise<{ numPages: number; getPage(n: number): Promise<Page> }>; destroy(): void } };

const load = <M,>(path: string): Promise<M> => import(/* webpackIgnore: true */ /* turbopackIgnore: true */ location.origin + path);

function within<R>(work: Promise<R>, ms: number, message: string): Promise<R> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, fail) => { timer = setTimeout(() => fail(new Error(message)), ms); });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

async function ocr(images: Source[], say: Say, t: T) {
  const base = `${location.origin}/vendor/tesseract`;
  let worker: Worker | undefined;
  const job = (async () => {
    const { default: tesseract } = await load<Tesseract>("/vendor/tesseract/tesseract.esm.min.js");
    worker = await tesseract.createWorker("eng", 1, {
      workerPath: `${base}/worker.min.js`, workerBlobURL: false, corePath: base, langPath: base,
      logger: (m: { status: string; progress: number }) => m.status === "recognizing text" && say(`${t("Reading the photo", "फ़ोटो पढ़ी जा रही है")}: ${Math.round(m.progress * 100)}%`),
    });
    let text = "";
    for (const image of images) text += `${(await worker.recognize(image)).data.text}\n`;
    return text;
  })();
  try {
    return await within(job, 150_000, t("Reading took too long. Try a PDF or a smaller photo.", "पढ़ने में बहुत समय लगा। PDF या छोटी फ़ोटो दें।"));
  } finally {
    worker?.terminate();
  }
}

/** Big phone photos are made smaller, turned upright and greyed, which helps reading. */
async function preparePhoto(file: File, t: T) {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(t("This photo could not be opened. Use JPG, PNG or WebP.", "यह फ़ोटो नहीं खुली। JPG, PNG या WebP दें।"));
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.filter = "grayscale(1)";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

const plain = (text: string): Line[] => text.split("\n").map((x) => ({ text: x }));

/** Joins the pieces of a PDF page into lines, and keeps the font height that shows headings. */
export function pdfLines(items: Piece[]): Line[] {
  const lines: Line[] = [];
  let now: Line | null = null;
  let endX = 0, y = 0;
  for (const p of items) {
    if (p.str) {
      const height = p.height || 0, x = p.transform?.[4] ?? 0, top = p.transform?.[5] ?? y;
      if (now && height && Math.abs(top - y) > height * 0.6) { lines.push(now); now = null; }
      if (now && x - endX > height * 0.15) now.text += " ";
      now ??= { text: "", size: 0 };
      now.text += p.str;
      if (p.str.trim()) now.size = Math.max(now.size ?? 0, height);
      endX = x + (p.width ?? 0);
      if (height) y = top;
    }
    if (p.hasEOL && now) { lines.push(now); now = null; }
  }
  if (now) lines.push(now);
  return lines;
}

async function readPdf(file: File, say: Say, t: T): Promise<Line[]> {
  const pdfjs = await load<Pdf>("/vendor/pdfjs/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });
  try {
    const pdf = await within(task.promise, 60_000, "slow").catch((e: Error) => {
      throw new Error(e.name === "PasswordException"
        ? t("This PDF has a password. Upload one without a password.", "इस PDF पर पासवर्ड है। बिना पासवर्ड वाली दें।")
        : t("This PDF could not be opened. Try another PDF or a photo.", "यह PDF नहीं खुली। दूसरी PDF या फ़ोटो दें।"));
    });
    const pages: Page[] = [];
    for (let i = 1; i <= Math.min(pdf.numPages, MAX_PAGES); i++) pages.push(await pdf.getPage(i));
    const lines: Line[] = [];
    for (const page of pages) lines.push(...pdfLines((await page.getTextContent()).items));
    if (lines.map((l) => l.text).join(" ").trim().split(/\s+/).length >= 30) return lines;

    say(t("This PDF is a scan, so it is read like a photo…", "यह PDF स्कैन है, इसलिए फ़ोटो की तरह पढ़ी जा रही है…"));
    const canvases: Source[] = [];
    for (const page of pages) {
      const size = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: MAX_SIDE / Math.max(size.width, size.height) });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      canvases.push(canvas);
    }
    return plain(await ocr(canvases, say, t));
  } finally {
    task.destroy();
  }
}

/** A .docx file is a zip; its text is in word/document.xml. */
async function readDocx(file: File, t: T): Promise<Line[]> {
  const { unzipSync, strFromU8 } = await import("fflate");
  try {
    const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => f.name === "word/document.xml" && f.originalSize < 20_000_000,
    });
    const xml = new DOMParser().parseFromString(strFromU8(files["word/document.xml"]), "application/xml");
    return [...xml.getElementsByTagName("w:p")].flatMap((p) => {
      const text = [...p.getElementsByTagName("*")].map((n) => (n.nodeName === "w:t" ? n.textContent : n.nodeName === "w:tab" ? " " : n.nodeName === "w:br" ? "\n" : "")).join("");
      const style = p.getElementsByTagName("w:pStyle")[0]?.getAttribute("w:val") ?? "";
      const bullet = p.getElementsByTagName("w:numPr").length > 0;
      return text.split("\n").map((x) => ({ text: x, bullet, size: /^(title|heading)/i.test(style) ? 16 : 11 }));
    });
  } catch {
    throw new Error(t("This Word file could not be opened. Save it as PDF and try again.", "यह Word फ़ाइल नहीं खुली। PDF बनाकर दोबारा दें।"));
  }
}

export async function readResume(file: File, say: Say, t: T): Promise<string> {
  if (!file.size) throw new Error(t("This file is empty.", "यह फ़ाइल खाली है।"));
  if (file.size > 10 * 1024 * 1024) throw new Error(t("This file is over 10 MB. Upload a smaller one.", "यह फ़ाइल 10 MB से बड़ी है। छोटी फ़ाइल दें।"));
  say(t("Reading your resume…", "रिज़्यूमे पढ़ा जा रहा है…"));
  // the first bytes tell the real type; a name can lie
  const head = String.fromCharCode(...new Uint8Array(await file.slice(0, 1024).arrayBuffer()));
  let lines: Line[];
  if (head.includes("%PDF-")) lines = await readPdf(file, say, t);
  else if (head.startsWith("PK") && /\.docx$/i.test(file.name)) lines = await readDocx(file, t);
  else if (/^(\xFF\xD8\xFF|\x89PNG|RIFF[\s\S]{4}WEBP)/.test(head)) lines = plain(await ocr([await preparePhoto(file, t)], say, t));
  else if (/\.doc$/i.test(file.name)) throw new Error(t("Old .doc files cannot be read. Save it as DOCX or PDF.", "पुरानी .doc फ़ाइल नहीं पढ़ी जाती। DOCX या PDF में सेव करें।"));
  else throw new Error(t("This is not a PDF, DOCX, JPG, PNG or WebP file.", "यह PDF, DOCX, JPG, PNG या WebP फ़ाइल नहीं है।"));
  return toMarkdown(lines).replaceAll("\0", "").slice(0, 60_000);
}

/** For text that was pasted instead of uploaded. */
export const readText = (text: string) => toMarkdown(plain(text)).replaceAll("\0", "").slice(0, 60_000);
