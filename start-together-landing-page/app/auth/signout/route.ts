import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const requestOrigin = request.headers.get("origin");
  const { origin } = new URL(request.url);

  // Reject cross-site POST sign-out attempts (CSRF protection).
  if (requestOrigin && requestOrigin !== origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut({ scope: "local" });
  }

  const response = NextResponse.redirect(`${origin}/`, { status: 303 });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
