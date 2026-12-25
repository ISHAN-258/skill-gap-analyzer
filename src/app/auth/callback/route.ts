import { NextResponse, type NextRequest } from "next/server";
import { missingKeys, siteUrl } from "@/lib/env";
import { resetPass } from "@/lib/reset";
import { cookieOptions, userDb } from "@/lib/supabase";

/** Email links end here. Only two targets are possible, so a link cannot send people to another site. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const reset = query.get("next") === "/reset-password";
  const code = query.get("code");
  if (code && !missingKeys().length) {
    const db = await userDb();
    const { data, error } = await db.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const response = NextResponse.redirect(`${siteUrl()}${reset ? "/reset-password" : "/dashboard"}`);
      if (reset) response.cookies.set("may_reset", resetPass(data.user.id), { ...cookieOptions, maxAge: 900 });
      return response;
    }
  }
  return NextResponse.redirect(`${siteUrl()}/login?link=1`);
}
