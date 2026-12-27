import { NextResponse } from "next/server";
import { safeNextPath } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

function resolveRedirectOrigin(request: Request, fallbackOrigin: string) {
  if (process.env.NODE_ENV === "development") return fallbackOrigin;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      return new URL(siteUrl).origin;
    } catch {
      // Ignore malformed NEXT_PUBLIC_SITE_URL and fall back to request origin.
    }
  }

  return fallbackOrigin;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError = searchParams.get("error");
  const next = safeNextPath(searchParams.get("next"));

  if (oauthError) {
    const codeKey = oauthError === "access_denied" ? "access_denied" : "auth_callback_failed";
    const response = NextResponse.redirect(`${origin}/signin?error=${codeKey}`);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const safeOrigin = resolveRedirectOrigin(request, origin);
        const response = NextResponse.redirect(`${safeOrigin}${next}`);
        response.headers.set("Cache-Control", "private, no-store");
        return response;
      }
    }
  }

  const response = NextResponse.redirect(`${origin}/signin?error=auth_callback_failed`);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
