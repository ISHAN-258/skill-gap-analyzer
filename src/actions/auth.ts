"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { siteUrl } from "@/lib/env";
import type { T } from "@/lib/i18n";
import { resetPassIsGood } from "@/lib/reset";
import { clientIp, must, requireUser, underLimit } from "@/lib/session";
import { adminDb, passwordIsRight, userDb } from "@/lib/supabase";
import { run, Say, tooMany, type State } from "./shared";

const text = (form: FormData, name: string) => { const v = form.get(name); return typeof v === "string" ? v : ""; };

function readEmail(form: FormData, t: T) {
  const out = z.email().max(254).safeParse(text(form, "email").trim().toLowerCase());
  if (!out.success) throw new Say(t("Enter a valid email.", "सही ईमेल लिखें।"));
  return out.data;
}
function readPassword(value: string, t: T) {
  if (value.length < 8) throw new Say(t("Use a password of 8 or more characters.", "पासवर्ड 8 या ज़्यादा अक्षरों का रखें।"));
  if (new TextEncoder().encode(value).length > 72) throw new Say(t("This password is too long.", "यह पासवर्ड बहुत लंबा है।"));
  return value;
}
const serviceDown = (e: { status?: number }) => e.status === undefined || e.status >= 500;

export async function signup(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const name = text(form, "name").replace(/\s+/g, " ").trim();
    if (!name || name.length > 100) throw new Say(t("Enter your name.", "अपना नाम लिखें।"));
    const email = readEmail(form, t);
    const password = readPassword(text(form, "password"), t);
    // generous, because a whole college can share one IP address
    if (!(await underLimit("signup", await clientIp(), 40, 3600))) throw tooMany(t);
    const db = await userDb();
    const { data, error } = await db.auth.signUp({
      email, password, options: { data: { full_name: name }, emailRedirectTo: `${siteUrl()}/auth/callback` },
    });
    if (error && serviceDown(error)) throw error;
    if (error?.code === "over_email_send_rate_limit") throw new Say(t("Too many emails were sent just now. Try again in an hour.", "अभी बहुत ईमेल भेजे जा चुके हैं। एक घंटे बाद कोशिश करें।"));
    if (error?.code === "weak_password") throw new Say(t("This password is too easy to guess. Choose another.", "यह पासवर्ड आसान है। दूसरा चुनें।"));
    // Supabase returns a user without identities when the email is already taken
    if (error || !data.user?.identities?.length) {
      throw new Say(t("This email cannot be registered. If it is yours, log in or reset the password.", "यह ईमेल रजिस्टर नहीं हो सकता। आपका है तो लॉग इन करें या पासवर्ड बदलें।"));
    }
    if (data.session) redirect("/dashboard");
    return { ok: t("Check your email and open the link in this same browser to finish.", "अपना ईमेल देखें और लिंक इसी ब्राउज़र में खोलें।") };
  });
}

export async function login(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const wrong = new Say(t("Wrong email or password, or the email is not confirmed yet.", "ईमेल या पासवर्ड गलत है, या ईमेल अभी पक्का नहीं हुआ।"));
    const email = text(form, "email").trim().toLowerCase().slice(0, 254);
    const password = text(form, "password").slice(0, 200);
    if (!email || !password) throw new Say(t("Enter your email and password.", "ईमेल और पासवर्ड लिखें।"));
    const ip = await clientIp();
    const free = await Promise.all([
      underLimit("login-ip", ip, 150, 900), underLimit("login-email", email, 30, 900), underLimit("login", `${ip}|${email}`, 8, 900),
    ]);
    if (free.includes(false)) throw tooMany(t);
    const { error } = await (await userDb()).auth.signInWithPassword({ email, password });
    if (error) throw serviceDown(error) ? error : wrong;
    redirect("/dashboard");
  });
}

export async function logout() {
  await run(async () => {
    await (await userDb()).auth.signOut({ scope: "local" });
    return {};
  });
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function logoutEverywhere(): Promise<State> {
  return run(async () => {
    const { db } = await requireUser();
    const { error } = await db.auth.signOut({ scope: "global" });
    if (error) throw error;
    redirect("/login");
  });
}

export async function forgot(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const email = readEmail(form, t);
    const free = await Promise.all([underLimit("forgot-ip", await clientIp(), 30, 3600), underLimit("forgot", email, 3, 3600)]);
    if (free.includes(false)) throw tooMany(t);
    const { error } = await (await userDb()).auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
    if (error && serviceDown(error)) throw error;
    return { ok: t("If this email has an account, a reset link is on its way. Open it in this same browser.", "अगर इस ईमेल का खाता है तो लिंक भेजा जा रहा है। उसे इसी ब्राउज़र में खोलें।") };
  });
}

/** After a reset link. The old password is not asked, because the link proves the email. */
export async function resetPassword(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const { db, id } = await requireUser();
    const jar = await cookies();
    if (!resetPassIsGood(id, jar.get("may_reset")?.value)) throw new Say(t("This reset link has expired. Ask for a new one.", "यह लिंक पुराना हो गया। नया लिंक मँगाएँ।"));
    const { error } = await db.auth.updateUser({ password: readPassword(text(form, "password"), t) });
    if (error) throw serviceDown(error) ? error : new Say(t("Choose a different password.", "कोई दूसरा पासवर्ड चुनें।"));
    jar.delete("may_reset");
    await db.auth.signOut({ scope: "others" });
    redirect("/dashboard");
  });
}

async function confirmPassword(form: FormData, field: string, t: T) {
  const user = await requireUser();
  if (!(await underLimit("confirm", user.id, 8, 900))) throw tooMany(t);
  if (!(await passwordIsRight(user.email, text(form, field).slice(0, 200)))) throw new Say(t("Your current password is wrong.", "मौजूदा पासवर्ड गलत है।"));
  return user;
}

export async function changePassword(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const next = readPassword(text(form, "password"), t);
    const { db } = await confirmPassword(form, "current", t);
    const { error } = await db.auth.updateUser({ password: next });
    if (error) throw serviceDown(error) ? error : new Say(t("Choose a different password.", "कोई दूसरा पासवर्ड चुनें।"));
    await db.auth.signOut({ scope: "others" });
    return { ok: t("Password changed. Other devices were logged out.", "पासवर्ड बदल गया। बाकी डिवाइस लॉग आउट हो गए।") };
  });
}

export async function changeEmail(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const email = readEmail(form, t);
    const { db } = await confirmPassword(form, "current", t);
    const { error } = await db.auth.updateUser({ email }, { emailRedirectTo: `${siteUrl()}/auth/callback` });
    if (error && serviceDown(error)) throw error;
    return { ok: t("If this email can be used, a link was sent to confirm it.", "अगर यह ईमेल इस्तेमाल हो सकता है तो पक्का करने का लिंक भेजा गया है।") };
  });
}

export async function deleteAccount(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const { id, db } = await confirmPassword(form, "confirm", t);
    const { error } = await adminDb().auth.admin.deleteUser(id);
    if (error) throw error;
    await db.auth.signOut({ scope: "local" });
    redirect("/?deleted=1");
  });
}

export async function saveProfile(_: State, form: FormData): Promise<State> {
  return run(async (t) => {
    const { db, id } = await requireUser();
    const full_name = text(form, "name").replace(/\s+/g, " ").trim();
    const education = text(form, "education").replace(/\s+/g, " ").trim();
    if (!full_name || full_name.length > 100) throw new Say(t("Enter your name.", "अपना नाम लिखें।"));
    if (education.length > 150) throw new Say(t("Education is too long.", "शिक्षा का विवरण बहुत लंबा है।"));
    must(await db.from("profiles").update({ full_name, education: education || null, updated_at: new Date().toISOString() }).eq("user_id", id).select("user_id"));
    revalidatePath("/", "layout");
    return { ok: t("Saved.", "सेव हो गया।") };
  });
}

export async function setPref(name: "lang" | "theme", value: string) {
  const allowed = { lang: ["en", "hi"], theme: ["light", "dark"] };
  if (!allowed[name]?.includes(value)) return;
  (await cookies()).set(name, value, { maxAge: 31_536_000, sameSite: "lax", secure: process.env.NODE_ENV === "production", httpOnly: true, path: "/" });
  revalidatePath("/", "layout");
}
