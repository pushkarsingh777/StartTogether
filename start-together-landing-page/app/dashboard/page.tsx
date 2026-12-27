import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Workspace | start-together" };

type Profile = {
  full_name: string | null;
  email: string;
  provider: string;
  created_at: string;
};

const AGENTS = [
  {
    name: "Validator",
    role: "AI Business Strategist",
    status: "Next up",
    tone: "accent",
    description: "Validates your startup idea with market research, competitors, SWOT analysis, and MVP recommendations.",
    folder: "validator/",
  },
  {
    name: "CTO",
    role: "AI Technical Co-founder",
    status: "Planned",
    tone: "mid",
    description: "Designs architecture, builds the MVP in an isolated preview, runs tests, and pushes to GitHub after approval.",
    folder: "cto/",
  },
  {
    name: "CMO",
    role: "AI Marketing Co-founder",
    status: "Planned",
    tone: "pale",
    description: "Creates brand positioning, LinkedIn and Instagram posts, blogs, and launch campaigns grounded in your product.",
    folder: "cmo/",
  },
];

export default async function Dashboard() {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/signin");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/signin?next=/dashboard");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, provider, created_at")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  const displayName =
    profile?.full_name?.trim() ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Founder";
  const email = profile?.email ?? user.email ?? "";
  const provider = profile?.provider ?? user.app_metadata?.provider ?? "email";

  return (
    <div className="dashboard">
      <header className="nav">
        <Link className="logo" href="/dashboard">start-together</Link>
        <nav aria-label="Workspace">
          <Link href="/">Landing page</Link>
        </nav>
        <form action="/auth/signout" method="post">
          <button type="submit" className="button small ghost">Sign out</button>
        </form>
      </header>

      <main className="band dashboard-main">
        <div className="head">
          <p className="eyebrow">Founder workspace</p>
          <h1>Welcome, {displayName}</h1>
          <p>Your account is verified and stored in Supabase. Next, we’ll wire up the Validator agent.</p>
        </div>

        <section className="dashboard-grid" aria-label="AI Agents">
          {AGENTS.map((agent) => (
            <article key={agent.name} className="agent-card" data-tone={agent.tone}>
              <div className="agent-top">
                <span className="who">{agent.name}</span>
                <span className="badge">{agent.status}</span>
              </div>
              <h3>{agent.role}</h3>
              <p>{agent.description}</p>
              <small>Separate folder: <code>{agent.folder}</code></small>
            </article>
          ))}
        </section>

        <section className="card profile-card" aria-label="Account details">
          <h3>Account stored in Supabase</h3>
          <dl className="profile-meta">
            <div><dt>Name</dt><dd>{displayName}</dd></div>
            <div><dt>Email</dt><dd>{email}</dd></div>
            <div><dt>Sign-in method</dt><dd className="cap">{provider}</dd></div>
            <div><dt>Profile row</dt><dd>{profile ? "Saved in public.profiles" : "Run 001_profiles.sql migration"}</dd></div>
          </dl>
        </section>
      </main>
    </div>
  );
}
