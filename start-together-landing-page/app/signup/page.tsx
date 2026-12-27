import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import { getSupabaseEnv, safeNextPath } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign up | start-together" };

export default async function SignUp({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const { configured } = getSupabaseEnv();

  return (
    <AuthForm
      mode="signup"
      nextPath={safeNextPath(params.next)}
      configured={configured}
    />
  );
}
