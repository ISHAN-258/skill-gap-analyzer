import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { supabaseEnv } from "./env";

const LIFE = 15 * 60 * 1000;
const sign = (user: string, until: string) => createHmac("sha256", supabaseEnv().service).update(`reset:${user}:${until}`).digest("hex");

/** Proof, valid for 15 minutes, that this user has just opened a password reset link. */
export function resetPass(user: string) {
  const until = String(Date.now() + LIFE);
  return `${until}.${sign(user, until)}`;
}
export function resetPassIsGood(user: string, value = "") {
  const [until, mark = ""] = value.split(".");
  const right = sign(user, until);
  return mark.length === right.length && timingSafeEqual(Buffer.from(mark), Buffer.from(right)) && Number(until) > Date.now();
}
