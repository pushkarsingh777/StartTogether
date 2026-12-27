import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import { getSupabaseEnv, safeNextPath } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in | start-together" };

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Sign-in was canceled. Please try again.",
  auth_callback_failed: "Could not complete sign-in. Please try again.",
};

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const { configured } = getSupabaseEnv();
  const initialError = params.error ? (ERROR_MESSAGES[params.error] ?? "Sign-in failed. Please try again.") : "";

  return (
    <AuthForm
      mode="signin"
      nextPath={safeNextPath(params.next)}
      initialError={initialError}
      configured={configured}
    />
  );
}
