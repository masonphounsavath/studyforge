import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Landing for links in auth emails (sign-up confirmation and password reset). Supports two link formats:
 *
 * - `?token_hash=…&type=…` (from the customized email template): verified
 *   directly, so it works in any browser or device, including Gmail's in-app
 *   browser.
 * - `?code=…` (Supabase's default template, PKCE): only works in the same
 *   browser that signed up, because the code verifier lives in a cookie there.
 *
 * Either way Supabase has already confirmed the email by the time the person
 * gets here, so a failed sign-in sends them to log in rather than showing an error.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  const supabase = await createClient();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    // A password-reset link signs the person in, then asks for a new password.
    if (!error) {
      return NextResponse.redirect(`${origin}${type === "recovery" ? "/update-password" : "/dashboard"}`);
    }
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/dashboard`);
  }

  if (type === "recovery") return NextResponse.redirect(`${origin}/forgot-password?error=expired`);
  return NextResponse.redirect(`${origin}/login?error=auth_callback`);
}
