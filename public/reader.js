// Reads text from a resume inside the browser. The libraries load only when needed.
const MAX_PAGES = 3;
const MAX_SIDE = 2400;

function timeout(promise, ms, message) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(message)), ms); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

async function ocr(images, say) {
  const { default: Tesseract } = await import("./vendor/tesseract/tesseract.esm.min.js");
  const base = location.origin + "/vendor/tesseract";
  let worker;
  const job = (async () => {
    worker = await Tesseract.createWorker("eng", 1, {
      workerPath: base + "/worker.min.js", workerBlobURL: false, corePath: base, langPath: base,
      logger: (m) => m.status === "recognizing text" && say(`Reading the photo: ${Math.round(m.progress * 100)}%`),
    });
    let text = "";
    for (const image of images) text += (await worker.recognize(image)).data.text + "\n";
    return text;
  })();
  try {
    return await timeout(job, 150000, "Reading took too long. Try a PDF or a smaller photo.");
  } finally {
    worker?.terminate();
  }
}

// big phone photos are made smaller, turned upright and greyed, which helps OCR
async function preparePhoto(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This photo could not be opened. Use JPG, PNG or WebP.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.filter = "grayscale(1)";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

async function readPdf(file, say) {
  const pdfjs = await import("./vendor/pdfjs/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });
  try {
    let pdf;
    try {
      pdf = await timeout(task.promise, 60000, "slow");
    } catch (e) {
      throw new Error(e.name === "PasswordException"
        ? "This PDF has a password. Upload one without a password."
        : "This PDF could not be opened. Try another PDF or a photo.");
    }
    const pages = [];
    for (let i = 1; i <= Math.min(pdf.numPages, MAX_PAGES); i++) pages.push(await pdf.getPage(i));
    let text = "";
    for (const page of pages) {
      const { items } = await page.getTextContent();
      text += items.map((t) => t.str + (t.hasEOL ? "\n" : " ")).join("") + "\n";
    }
    if (text.trim().split(/\s+/).length >= 30) return text;

    say("This PDF is a scan, so it is read like a photo…");
    const canvases = [];
    for (const page of pages) {
      const size = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: MAX_SIDE / Math.max(size.width, size.height) });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      canvases.push(canvas);
    }
    return await ocr(canvases, say);
  } finally {
    task.destroy();
  }
}

export async function readResume(file, say) {
  if (file.size > 10 * 1024 * 1024) throw new Error("This file is over 10 MB. Upload a smaller one.");
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isPdf && !file.type.startsWith("image/")) throw new Error("Upload a PDF, JPG, PNG or WebP file.");
  say("Reading your resume…");
  const text = isPdf ? await readPdf(file, say) : await ocr([await preparePhoto(file)], say);
  return text.replaceAll("\0", "").slice(0, 60000);
}
