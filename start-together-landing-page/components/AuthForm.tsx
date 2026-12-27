"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { safeNextPath } from "@/lib/supabase/env";
import SceneBoundary from "./SceneBoundary";

const Gallery = dynamic(() => import("./Gallery"), { ssr: false });

type Mode = "signin" | "signup";
type Provider = "google" | "github";
type Errors = { name?: string; email?: string; password?: string };

export default function AuthForm({
  mode,
  nextPath = "/dashboard",
  initialError = "",
  configured = true,
}: {
  mode: Mode;
  nextPath?: string;
  initialError?: string;
  configured?: boolean;
}) {
  const router = useRouter();
  const isSignUp = mode === "signup";
  const destination = safeNextPath(nextPath);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState<"email" | Provider | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (isSignUp && !name.trim()) next.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Enter a valid email address.";
    if (isSignUp ? password.length < 8 : !password) {
      next.password = isSignUp ? "Use at least 8 characters." : "Enter your password.";
    }
    setErrors(next);
    setFormError("");
    setNotice("");
    if (Object.keys(next).length > 0) return;

    if (!configured) {
      setFormError("Supabase isn’t configured yet. Add your project URL and publishable key to .env.local.");
      return;
    }

    setPending("email");
    try {
      const supabase = createClient();
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(destination)}`,
          },
        });
        if (error) {
          setFormError(error.message);
          return;
        }
        if (data.session) {
          router.push(destination);
          router.refresh();
          return;
        }
        setPassword("");
        setNotice("Account created. Check your email for a confirmation link to finish signing in.");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setFormError(error.message);
        return;
      }
      router.push(destination);
      router.refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPending(null);
    }
  };

  const handleProvider = async (provider: Provider) => {
    setErrors({});
    setFormError("");
    setNotice("");

    if (!configured) {
      setFormError("Supabase isn’t configured yet. Add your project URL and publishable key to .env.local.");
      return;
    }

    setPending(provider);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(destination)}`,
          ...(provider === "google" ? { queryParams: { prompt: "select_account" } } : {}),
        },
      });
      if (error) {
        setFormError(error.message);
        setPending(null);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not start sign-in.");
      setPending(null);
    }
  };

  return (
    <div className="auth">
      <div className="auth-side" aria-hidden="true">
        <SceneBoundary><Gallery /></SceneBoundary>
      </div>
      <main className="auth-main">
        <Link className="logo" href="/">start-together</Link>
        <div>
          <h1>{isSignUp ? "Start with us" : "Welcome back"}</h1>
          {!configured && (
            <p className="notice">
              Setup needed: copy <code>.env.local.example</code> to <code>.env.local</code> and add your Supabase keys.
            </p>
          )}
          <div className="providers">
            <button
              type="button"
              className="button ghost"
              disabled={pending !== null}
              onClick={() => handleProvider("google")}
            >
              {pending === "google" ? "Opening…" : "Google"}
            </button>
            <button
              type="button"
              className="button ghost"
              disabled={pending !== null}
              onClick={() => handleProvider("github")}
            >
              {pending === "github" ? "Opening…" : "GitHub"}
            </button>
          </div>
          <p className="or">or</p>
          <form noValidate onSubmit={handleSubmit}>
            {isSignUp && (
              <div className="field">
                <label htmlFor="auth-name">Name</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  value={name}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "auth-name-error" : undefined}
                  onChange={(e) => { setName(e.target.value); setErrors((prev) => ({ ...prev, name: undefined })); }}
                />
                <p id="auth-name-error" className="error" role="alert">{errors.name ?? ""}</p>
              </div>
            )}
            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "auth-email-error" : undefined}
                onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: undefined })); }}
              />
              <p id="auth-email-error" className="error" role="alert">{errors.email ?? ""}</p>
            </div>
            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <div className="secret">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  maxLength={128}
                  value={password}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "auth-password-error" : isSignUp ? "auth-password-hint" : undefined}
                  onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: undefined })); }}
                />
                <button
                  type="button"
                  className="link"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {isSignUp && <small id="auth-password-hint">At least 8 characters.</small>}
              <p id="auth-password-error" className="error" role="alert">{errors.password ?? ""}</p>
            </div>
            <p className="error" role="alert">{formError}</p>
            <button type="submit" className="button" disabled={pending !== null}>
              {pending === "email"
                ? isSignUp ? "Creating account…" : "Signing in…"
                : isSignUp ? "Create account" : "Sign in"}
            </button>
          </form>
          <p className="notice" role="status">{notice}</p>
          <p>
            {isSignUp ? "Already have an account? " : "New here? "}
            <Link className="link" href={isSignUp ? "/signin" : "/signup"}>
              {isSignUp ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
