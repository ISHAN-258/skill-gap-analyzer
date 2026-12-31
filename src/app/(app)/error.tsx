"use client";
import { useT } from "@/components/lang";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return (
    <main className="mx-auto max-w-xl p-4 pt-16"><section className="part py-8" role="alert">
      <h1>{t("This page could not load", "यह पेज नहीं खुला")}</h1>
      <p className="mt-2 text-soft">{t("The database did not answer. What you saved is safe. Wait a minute and press the button.", "डेटाबेस ने जवाब नहीं दिया। आपका सेव काम सुरक्षित है। एक मिनट रुककर बटन दबाएँ।")}</p>
      <button className="btn mt-6" onClick={() => { reset(); location.reload(); }}>{t("Load the page again", "पेज दोबारा खोलें")}</button>
    </section></main>
  );
}
