"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type TabId = "players" | "clubs" | "academies" | "news" | "account";

type DirectoryEntry = {
  id: string;
  name: string;
  image: string | null;
  subtitle: string | null;
  detail: string | null;
  url?: string | null;
};

type SearchResponse = {
  results?: DirectoryEntry[];
  error?: string;
};

const tabs: { id: TabId; label: string }[] = [
  { id: "players", label: "Footballers" },
  { id: "clubs", label: "Clubs" },
  { id: "academies", label: "Academies" },
  { id: "news", label: "News" },
  { id: "account", label: "Sign up / Log in" },
];

const searchHints: Partial<Record<TabId, string>> = {
  players: "Search footballers worldwide",
  clubs: "Search football clubs worldwide",
  academies: "Search academies by name, city, or country",
  news: "Search global football news",
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function FootballDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("players");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DirectoryEntry[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchPending, setSearchPending] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [authPending, setAuthPending] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUser(session?.user ?? null);
      }
    });

    void supabase.auth.getSession().then(({ data: sessionData, error }) => {
      if (!active) {
        return;
      }
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      setUser(sessionData.session?.user ?? null);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  async function searchDirectory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchMessage("");
    setResults([]);
    setHasSearched(false);

    if (activeTab === "account") {
      return;
    }

    const term = query.trim();
    if ((activeTab === "players" || activeTab === "clubs") && term.length < 2) {
      setSearchMessage("Enter at least 2 characters to search.");
      return;
    }

    setSearchPending(true);
    try {
      const isFootballApi = activeTab === "players" || activeTab === "clubs";
      const endpoint = isFootballApi ? "/api/football" : "/api/directory";
      const parameters = new URLSearchParams({
        type: activeTab === "clubs" ? "teams" : activeTab,
      });
      if (term) {
        parameters.set("q", term);
      }

      const response = await fetch(`${endpoint}?${parameters.toString()}`);
      const payload = (await response.json()) as SearchResponse;
      if (!response.ok) {
        setSearchMessage(payload.error ?? "Search failed. Please try again.");
        return;
      }

      setResults(payload.results ?? []);
      setHasSearched(true);
      if (!payload.results?.length) {
        setSearchMessage("No matching records found in the global directory.");
      }
    } catch {
      setSearchMessage("Could not reach the directory. Check your connection and try again.");
    } finally {
      setSearchPending(false);
    }
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthMessage("");

    if (!supabase) {
      setAuthMessage(
        "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local, then restart the dev server."
      );
      return;
    }

    setAuthPending(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) {
          setAuthMessage(error.message);
        } else if (data.session) {
          setUser(data.user);
          setAuthMessage("Your account is ready.");
        } else {
          setAuthMessage("Check your email to confirm your new account.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setAuthMessage(error.message);
        } else {
          setUser(data.user);
          setAuthMessage("You are signed in.");
        }
      }
    } finally {
      setAuthPending(false);
    }
  }

  async function signOut() {
    if (!supabase) {
      return;
    }
    setAuthMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthMessage(error.message);
      return;
    }
    setUser(null);
    setAuthMessage("You are signed out.");
  }

  function chooseTab(tab: TabId) {
    setActiveTab(tab);
    setResults([]);
    setHasSearched(false);
    setSearchMessage("");
    setAuthMessage("");
  }

  return (
    <main className="min-h-screen">
      <div className="pitch-gradient fixed inset-0 -z-10" aria-hidden="true" />
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-10">
        <a href="/" className="flex shrink-0 items-center gap-3" aria-label="Z-Sports Centre home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground">
            Z
          </span>
          <span className="hidden text-sm font-semibold tracking-wide sm:inline">
            Z-Sports Centre
          </span>
        </a>
        <p className="hidden text-sm text-slate-400 md:block">
          The global home of football
        </p>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
          WORLDWIDE
        </span>
      </header>

      <div className="mx-auto w-full max-w-7xl px-5 pb-12 lg:px-10">
        <section className="pt-8 sm:pt-14">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Z-Sports Centre
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Football has no borders.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
            Discover footballers, clubs, academies, and news from around the
            world. Public directories are shared across all accounts.
          </p>
        </section>

        <div className="mt-9 overflow-x-auto border-b border-white/10">
          <nav className="flex min-w-max gap-2" role="tablist" aria-label="Global football sections">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls="dashboard-panel"
                onClick={() => chooseTab(tab.id)}
                className={`border-b-2 px-4 py-3 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "border-emerald-400 text-emerald-300"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <section
          id="dashboard-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="glass-panel mt-6 min-h-[430px] rounded-2xl p-5 sm:p-8"
        >
          {activeTab === "account" ? (
            <div className="mx-auto max-w-lg py-3">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-400">
                Your account
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                {user ? "Welcome to the global game" : "Join the global game"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Sign up or log in with Supabase. Football directories remain
                public and shared worldwide.
              </p>

              {user ? (
                <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-sm text-slate-400">Signed in as</p>
                  <p className="mt-1 font-medium">{user.email}</p>
                  <button
                    type="button"
                    onClick={signOut}
                    className="mt-5 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium transition hover:border-emerald-400/50 hover:text-emerald-300"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-6 grid grid-cols-2 rounded-lg bg-white/[0.04] p-1">
                    {(["signup", "login"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setAuthMode(mode);
                          setAuthMessage("");
                        }}
                        className={`rounded-md px-3 py-2 text-sm font-medium capitalize ${
                          authMode === mode
                            ? "bg-emerald-500 text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {mode === "signup" ? "Create account" : "Log in"}
                      </button>
                    ))}
                  </div>
                  <form onSubmit={submitAuth} className="mt-5 space-y-4">
                    <label className="block text-sm font-medium text-slate-300">
                      Email
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-navy-950/80 px-3 text-white outline-none transition focus:border-emerald-400"
                        placeholder="you@example.com"
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-300">
                      Password
                      <input
                        required
                        minLength={8}
                        type="password"
                        autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-navy-950/80 px-3 text-white outline-none transition focus:border-emerald-400"
                        placeholder="At least 8 characters"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={authPending}
                      className="w-full rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {authPending
                        ? "Please wait..."
                        : authMode === "signup"
                          ? "Create account"
                          : "Log in"}
                    </button>
                  </form>
                </>
              )}
              {authMessage && (
                <p className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-300" role="status">
                  {authMessage}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-400">
                    Worldwide directory
                  </p>
                  <h2 className="mt-2 text-2xl font-bold">
                    {tabs.find((tab) => tab.id === activeTab)?.label}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                    {activeTab === "players" || activeTab === "clubs"
                      ? "Search the worldwide API-Football database. Coverage depends on your API plan."
                      : activeTab === "academies"
                        ? "Browse academy profiles shared on this platform, from every country."
                        : "Browse football articles published to the shared global platform."}
                  </p>
                </div>
                <form onSubmit={searchDirectory} className="flex w-full gap-2 md:max-w-xl">
                  <label className="sr-only" htmlFor="directory-search">
                    {searchHints[activeTab]}
                  </label>
                  <input
                    id="directory-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={searchHints[activeTab]}
                    className="h-11 min-w-0 flex-1 rounded-lg border border-white/10 bg-navy-950/80 px-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400"
                  />
                  <button
                    type="submit"
                    disabled={searchPending}
                    className="rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-emerald-400 disabled:opacity-60"
                  >
                    {searchPending ? "Searching..." : "Search"}
                  </button>
                </form>
              </div>

              {searchMessage && (
                <p className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300" role="status">
                  {searchMessage}
                </p>
              )}

              {results.length > 0 && (
                <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {results.map((entry) => (
                    <article
                      key={entry.id}
                      className="glass-card rounded-xl p-5 transition"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-sm font-bold text-emerald-300"
                          aria-hidden="true"
                        >
                          {getInitials(entry.name)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold">{entry.name}</h3>
                          {entry.subtitle && (
                            <p className="mt-1 text-xs text-emerald-300">
                              {entry.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                      {entry.detail && (
                        <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-400">
                          {entry.detail}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {!hasSearched && !searchPending && !searchMessage && (
                <div className="mt-12 rounded-xl border border-dashed border-white/10 px-5 py-10 text-center">
                  <p className="font-medium text-slate-200">
                    Search the global {activeTab} directory
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {activeTab === "academies" || activeTab === "news"
                      ? "Enter a term, or leave the search empty to browse the latest 20 records."
                      : "Enter at least 2 characters to find matching records."}
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
