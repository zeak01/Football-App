"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  Trophy,
  ShieldCheck,
  Award,
  Sparkles,
  Calendar,
  MapPin,
  Users,
  Search,
  ArrowUpRight,
  Filter,
  ExternalLink,
  ChevronRight,
  Star,
  Compass,
  Flame,
  Globe,
  Building2,
  GraduationCap,
  Newspaper,
  LogIn,
  UserCheck,
  Briefcase,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  Eye,
  Share2,
  FileText,
  X,
  Check,
  Send,
  AlertCircle,
  ArrowRight,
  UserPlus,
  Radio,
  Zap,
  TrendingUp,
  RefreshCw,
  Sun,
  Moon,
} from "lucide-react";

type TabId = "opportunities" | "talents" | "academies" | "clubs" | "news" | "account";

export type DirectoryItem = {
  id: string;
  name: string;
  image: string | null;
  subtitle: string | null;
  detail: string | null;
  url?: string | null;
  type?: string;
  badge?: string;
  location?: string;
  countryCode?: string;
  deadline?: string;
  positions?: string[];
  ageGroup?: string;
  skills?: string[];
  achievements?: string[];
  facilities?: string[];
  programmes?: string[];
  contactEmail?: string;
  verified?: boolean;
  meta?: Record<string, any>;
};

type SearchResponse = {
  results?: DirectoryItem[];
  error?: string;
};

const tabs: { id: TabId; label: string; icon: any; countBadge?: string }[] = [
  { id: "opportunities", label: "Trials & Opportunities", icon: Flame, countBadge: "HOT" },
  { id: "talents", label: "Talent Radar", icon: Compass, countBadge: "NEW" },
  { id: "academies", label: "Elite Academies", icon: GraduationCap },
  { id: "clubs", label: "Pro Clubs", icon: Building2 },
  { id: "news", label: "Editorial & Intel", icon: Newspaper },
  { id: "account", label: "Portal & Account", icon: LogIn },
];

const regions = ["ALL", "AFRICA", "EUROPE", "AMERICAS", "ASIA"] as const;
const opportunityTypes = [
  { id: "ALL", label: "All Formats" },
  { id: "FIRST_TEAM_TRIAL", label: "First Team Trial" },
  { id: "SCHOLARSHIP", label: "Scholarship" },
  { id: "SCOUTING_SHOWCASE", label: "Scouting Combine" },
  { id: "ACADEMY_ADMISSION", label: "Academy Admission" },
];

const positionsList = [
  { id: "ALL", label: "All Positions" },
  { id: "STRIKER", label: "Strikers (ST)" },
  { id: "LEFT_WINGER", label: "Wingers (LW/RW)" },
  { id: "ATTACKING_MIDFIELD", label: "Attacking Midfield (AM)" },
  { id: "CENTRAL_MIDFIELD", label: "Central Midfield (CM)" },
  { id: "DEFENSIVE_MIDFIELD", label: "Defensive Midfield (DM)" },
  { id: "CENTRE_BACK", label: "Centre Back (CB)" },
  { id: "GOALKEEPER", label: "Goalkeepers (GK)" },
];

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function FootballDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("opportunities");
  const [query, setQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("ALL");
  const [selectedOppType, setSelectedOppType] = useState<string>("ALL");
  const [selectedPosition, setSelectedPosition] = useState<string>("ALL");

  const [results, setResults] = useState<DirectoryItem[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Modal / Detail state
  const [selectedItem, setSelectedItem] = useState<DirectoryItem | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applicantName, setApplicantName] = useState("");
  const [applicantAge, setApplicantAge] = useState("");
  const [applicantVideo, setApplicantVideo] = useState("");
  const [applicantContact, setApplicantContact] = useState("");

  // News state
  type NewsArticle = {
    id: string;
    title: string;
    description: string;
    image: string | null;
    link: string;
    pubDate: string;
    source: string;
    sourceIcon: string;
    timeAgo: string;
    category: string;
    author: string;
    readTime: number;
    isFeatured: boolean;
    tags: string[];
    isLive: boolean;
  };
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsMeta, setNewsMeta] = useState<{
    liveFeedCount: number;
    editorialCount: number;
    totalReturned: number;
    lastFetched: string;
    sources: string[];
  } | null>(null);
  const [newsSourceFilter, setNewsSourceFilter] = useState<"all" | "live" | "editorial">("all");

  // Theme state
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = localStorage.getItem("z-sports-theme");
    const initial = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("z-sports-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  }

  // Supabase Auth
  const [user, setUser] = useState<User | null>(null);
  const [authPending, setAuthPending] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });
    void supabase.auth.getSession().then(({ data: sessionData, error }) => {
      if (!active) return;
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

  // Fetch live news
  async function fetchNews(search: string = "", source: "all" | "live" | "editorial" = "all") {
    setNewsLoading(true);
    try {
      const params = new URLSearchParams({ source });
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/news?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setNewsArticles(data.articles ?? []);
        setNewsMeta(data.meta ?? null);
      }
    } catch {
      // silent — keep existing articles
    } finally {
      setNewsLoading(false);
    }
  }

  // Load default data for active tab on mount and tab switch
  useEffect(() => {
    if (activeTab === "account") return;
    if (activeTab === "news") {
      fetchNews(query, newsSourceFilter);
      return;
    }
    fetchTabDirectory(activeTab, query, selectedRegion, selectedOppType, selectedPosition);
  }, [activeTab, selectedRegion, selectedOppType, selectedPosition, newsSourceFilter]);

  async function fetchTabDirectory(
    tab: TabId,
    searchTerm: string,
    reg: string,
    oppType: string,
    pos: string
  ) {
    setLoading(true);
    setMessage("");
    try {
      const endpoint = "/api/directory";
      const params = new URLSearchParams({ type: tab });
      if (searchTerm.trim()) params.set("q", searchTerm.trim());
      if (reg !== "ALL") params.set("region", reg);
      if (oppType !== "ALL") params.set("opportunityType", oppType);
      if (pos !== "ALL") params.set("position", pos);

      const res = await fetch(`${endpoint}?${params.toString()}`);
      const payload: SearchResponse = await res.json();
      if (!res.ok) {
        setMessage(payload.error ?? "Failed to load directory data.");
        setResults([]);
      } else {
        setResults(payload.results ?? []);
        setHasSearched(true);
      }
    } catch {
      setMessage("Could not connect to the global scouting network. Please retry.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (activeTab === "news") {
      fetchNews(query, newsSourceFilter);
      return;
    }
    fetchTabDirectory(activeTab, query, selectedRegion, selectedOppType, selectedPosition);
  }

  function resetFilters() {
    setQuery("");
    setSelectedRegion("ALL");
    setSelectedOppType("ALL");
    setSelectedPosition("ALL");
    fetchTabDirectory(activeTab, "", "ALL", "ALL", "ALL");
  }

  function handleApplySubmit(e: FormEvent) {
    e.preventDefault();
    setApplySuccess(true);
    setTimeout(() => {
      setIsApplying(false);
      setApplySuccess(false);
      setApplicantName("");
      setApplicantAge("");
      setApplicantVideo("");
      setApplicantContact("");
    }, 2400);
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthMessage("");
    if (!supabase) {
      setAuthMessage("Supabase configuration missing in environment variables.");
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
        if (error) setAuthMessage(error.message);
        else if (data.session) {
          setUser(data.user);
          setAuthMessage("Your professional scouting account is ready.");
        } else {
          setAuthMessage("Please check your email to verify your registration.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setAuthMessage(error.message);
        else {
          setUser(data.user);
          setAuthMessage("Signed in successfully.");
        }
      }
    } finally {
      setAuthPending(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    setAuthMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthMessage(error.message);
      return;
    }
    setUser(null);
    setAuthMessage("Signed out safely.");
  }

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900 dark:text-slate-100 selection:bg-emerald-500 selection:text-white">
      {/* Background glow effects */}
      <div className="pitch-gradient fixed inset-0 -z-10" aria-hidden="true" />
      <div className="fixed -top-40 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[140px]" />

      {/* TOP LIVE BROADCAST TICKER */}
      <div className="border-b border-slate-200 dark:border-white/5 bg-white/80 dark:bg-navy-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 sm:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="truncate">GLOBAL SCOUTING RADAR ACTIVE</span>
            </span>
            <span className="hidden text-slate-300 dark:text-slate-600 sm:inline">•</span>
            <span className="hidden sm:inline">38 Countries Covered</span>
            <span className="hidden text-slate-300 dark:text-slate-600 md:inline">•</span>
            <span className="hidden md:inline">850+ Clubs & Academies Online</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
              V1.2 PRO
            </span>
          </div>
        </div>
      </div>

      {/* HEADER NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-white/85 dark:bg-navy-900/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4">
          <a href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3.5 group">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition group-hover:scale-105">
              <Trophy className="h-5 w-5 sm:h-6 sm:w-6 text-slate-950" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="truncate text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
                  Z-SPORTS <span className="text-emerald-600 dark:text-emerald-400">CENTRE</span>
                </span>
                <span className="shrink-0 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                  PRO
                </span>
              </div>
              <p className="truncate text-[10px] sm:text-[11px] font-medium tracking-wider text-slate-500 dark:text-slate-400">
                INTERNATIONAL SCOUTING & TALENT NETWORK
              </p>
            </div>
          </a>

          {/* Quick Stats Pill Header */}
          <div className="hidden lg:flex items-center gap-6 text-xs text-slate-600 dark:text-slate-300 shrink-0">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              <span>120+ Active Trials</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Verified Academies</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              <span>Direct European Pathways</span>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              title={theme === "dark" ? "Light Mode" : "Dark Mode"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user ? (
              <button
                onClick={() => setActiveTab("account")}
                className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <UserCheck className="h-4 w-4 shrink-0" />
                <span className="max-w-[90px] sm:max-w-[120px] truncate">{user.email}</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab("account")}
                className="flex items-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-3 sm:px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 transition hover:brightness-110 active:scale-95"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Portal Login</span>
                <span className="sm:hidden">Login</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-white/10 px-4 pt-10 pb-12 sm:px-8 sm:pt-16 sm:pb-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start gap-4">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="truncate sm:whitespace-normal">The Next-Generation Football Scouting & Transfer Ecosystem</span>
            </div>
            <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Where Football Talent Meets <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 dark:from-white dark:via-emerald-200 dark:to-emerald-400 bg-clip-text text-transparent">
                Global Opportunity.
              </span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
              Discover verified prospects, apply directly for trials and scholarships, browse elite academy facilities, and track international transfers across 38+ football nations.
            </p>
          </div>

          {/* KEY METRICS GRID */}
          <div className="mt-8 sm:mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="glass-card min-w-0 rounded-2xl p-4 sm:p-5">
              <p className="text-xl font-black text-slate-900 dark:text-white sm:text-3xl">4,500+</p>
              <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">Verified Talents</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Profiles reviewed & scouted</p>
            </div>
            <div className="glass-card min-w-0 rounded-2xl p-4 sm:p-5">
              <p className="text-xl font-black text-slate-900 dark:text-white sm:text-3xl">120+</p>
              <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">Active Trials & Combines</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Open recruitment boards</p>
            </div>
            <div className="glass-card min-w-0 rounded-2xl p-4 sm:p-5">
              <p className="text-xl font-black text-slate-900 dark:text-white sm:text-3xl">850+</p>
              <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">Partner Academies & Clubs</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Across Europe, Africa & Americas</p>
            </div>
            <div className="glass-card min-w-0 rounded-2xl p-4 sm:p-5">
              <p className="text-xl font-black text-slate-900 dark:text-white sm:text-3xl">94%</p>
              <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">Trial Review Rate</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Direct scout verification</p>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN PLATFORM WORKSPACE */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        {/* TABS NAVIGATION */}
        <div className="border-b border-slate-200 dark:border-white/10 pb-px">
          <nav className="flex flex-wrap gap-1 sm:gap-2" role="tablist">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedItem(null);
                  }}
                  className={`group flex items-center gap-2 border-b-2 px-3 py-2.5 sm:px-5 sm:py-3.5 text-xs sm:text-sm font-semibold transition ${
                    isActive
                      ? "border-emerald-500 dark:border-emerald-400 text-slate-900 dark:text-white"
                      : "border-transparent text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition ${
                      isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                    }`}
                  />
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {tab.countBadge && (
                    <span
                      className={`rounded-full px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wider ${
                        isActive
                          ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300"
                          : "bg-slate-200/70 text-slate-600 dark:bg-white/5 dark:text-slate-500"
                      }`}
                    >
                      {tab.countBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* WORKSPACE CONTENT AREA */}
        <div className="mt-6">
          {activeTab === "account" ? (
            /* ACCOUNT & AUTH PORTAL */
            <section className="glass-panel mx-auto max-w-xl rounded-3xl p-5 sm:p-10 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {user ? "Professional Scouting Account" : "Access Z-Sports Portal"}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Official passport for players, academy directors, and licensed scouts.
                  </p>
                </div>
              </div>

              {user ? (
                <div className="mt-8 space-y-6">
                  <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Logged in Identity
                    </p>
                    <p className="mt-1.5 break-all text-base font-bold text-slate-900 dark:text-white">{user.email}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>Authenticated</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setActiveTab("opportunities")}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4 text-left transition hover:border-emerald-500/40"
                    >
                      <Briefcase className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      <p className="mt-2 font-bold text-slate-900 dark:text-white">Browse Trials</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Apply for opportunities</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("talents")}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4 text-left transition hover:border-emerald-500/40"
                    >
                      <Compass className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                      <p className="mt-2 font-bold text-slate-900 dark:text-white">Talent Radar</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Explore scouted players</p>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={signOut}
                    className="w-full rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-xs font-bold text-red-600 dark:text-red-300 transition hover:bg-red-500/20"
                  >
                    Log Out of Session
                  </button>
                </div>
              ) : (
                <div className="mt-7">
                  <div className="grid grid-cols-2 rounded-xl bg-slate-100 dark:bg-navy-950/80 p-1">
                    {(["signup", "login"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setAuthMode(mode);
                          setAuthMessage("");
                        }}
                        className={`rounded-lg py-2.5 text-xs font-bold capitalize transition ${
                          authMode === mode
                            ? "bg-emerald-500 text-slate-950 shadow"
                            : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {mode === "signup" ? "Create Account" : "Sign In"}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={submitAuth} className="mt-6 space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="scout.player@example.com"
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950/90 px-3.5 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                      <input
                        required
                        minLength={8}
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950/90 px-3.5 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-400"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authPending}
                      className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-50"
                    >
                      {authPending
                        ? "Connecting..."
                        : authMode === "signup"
                          ? "Register as Player / Scout"
                          : "Log In to Portal"}
                    </button>
                  </form>
                </div>
              )}

              {authMessage && (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] p-3 text-xs text-slate-700 dark:text-slate-300">
                  <AlertCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span className="break-words">{authMessage}</span>
                </div>
              )}
            </section>
          ) : activeTab === "news" ? (
            /* ===== GLOBAL NEWS & INTEL HUB ===== */
            <div>
              {/* NEWS HEADER BAR */}
              <div className="glass-panel rounded-2xl p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-orange-500 shadow-lg shadow-red-500/20">
                      <Radio className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Global Football Intel</h2>
                        <span className="flex items-center gap-1 rounded-full bg-red-500/15 dark:bg-red-500/20 px-2 py-0.5 text-[10px] font-black text-red-600 dark:text-red-300">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
                          </span>
                          LIVE
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Real-time football news aggregated from top global sources
                      </p>
                    </div>
                  </div>

                  {/* Source filter pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(["all", "live", "editorial"] as const).map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setNewsSourceFilter(src)}
                        className={`rounded-lg px-3 py-1.5 text-[11px] font-bold capitalize transition ${
                          newsSourceFilter === src
                            ? "bg-emerald-500 text-slate-950 shadow"
                            : "bg-slate-200/70 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {src === "all" ? "All Sources" : src === "live" ? "⚡ Live Feeds" : "📰 Editorial"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search for news */}
                <form onSubmit={handleSearch} className="mt-4 flex flex-wrap sm:flex-nowrap gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search headlines, transfers, clubs..."
                      className="h-10 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950/80 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-emerald-400"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={newsLoading}
                      className="h-10 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                    >
                      Search
                    </button>
                    <button
                      type="button"
                      onClick={() => fetchNews("", newsSourceFilter)}
                      disabled={newsLoading}
                      className="h-10 rounded-xl border border-slate-200 dark:border-white/10 px-3 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white disabled:opacity-50"
                      title="Refresh feed"
                    >
                      <RefreshCw className={`h-4 w-4 ${newsLoading ? "animate-spin" : ""}`} />
                    </button>
                  </div>
                </form>

                {/* Feed stats */}
                {newsMeta && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Zap className="h-3 w-3 text-amber-500 dark:text-amber-400" />
                      {newsMeta.liveFeedCount} live articles
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      {newsMeta.editorialCount} editorial pieces
                    </span>
                    <span>
                      Sources: {newsMeta.sources.join(", ")}
                    </span>
                    <span>
                      Updated: {new Date(newsMeta.lastFetched).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>

              {/* NEWS CONTENT */}
              <div className="mt-6">
                {newsLoading ? (
                  /* Loading skeleton */
                  <div className="space-y-4">
                    <div className="glass-card animate-pulse rounded-2xl p-6">
                      <div className="flex flex-col sm:flex-row gap-5">
                        <div className="h-40 w-full sm:w-64 shrink-0 rounded-xl bg-slate-200 dark:bg-white/5" />
                        <div className="flex-1 space-y-3">
                          <div className="h-5 w-24 rounded bg-slate-200 dark:bg-white/5" />
                          <div className="h-6 w-3/4 rounded bg-slate-200 dark:bg-white/5" />
                          <div className="h-4 w-full rounded bg-slate-200 dark:bg-white/5" />
                          <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-white/5" />
                        </div>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="glass-card animate-pulse rounded-2xl p-5">
                          <div className="h-36 rounded-xl bg-slate-200 dark:bg-white/5" />
                          <div className="mt-3 h-4 w-3/4 rounded bg-slate-200 dark:bg-white/5" />
                          <div className="mt-2 h-3 w-full rounded bg-slate-200 dark:bg-white/5" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : newsArticles.length > 0 ? (
                  <div>
                    {/* FEATURED / BREAKING NEWS — first article */}
                    <a
                      href={newsArticles[0].link}
                      target="_blank"
                      rel="noreferrer"
                      className="group glass-card flex min-w-0 flex-col overflow-hidden rounded-2xl transition hover:border-emerald-500/30 sm:flex-row"
                    >
                      {newsArticles[0].image ? (
                        <div className="relative h-52 w-full shrink-0 overflow-hidden sm:h-auto sm:w-72 lg:w-80">
                          <img
                            src={newsArticles[0].image}
                            alt={newsArticles[0].title}
                            className="h-full w-full object-cover transition group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          {newsArticles[0].isLive && (
                            <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-red-600/90 px-2.5 py-1 text-[10px] font-black text-white backdrop-blur-sm">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                              </span>
                              BREAKING
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex h-52 w-full shrink-0 items-center justify-center bg-gradient-to-br from-emerald-500/15 to-slate-200 dark:from-emerald-900/40 dark:to-navy-950 sm:h-auto sm:w-72 lg:w-80">
                          <Newspaper className="h-16 w-16 text-emerald-500/30" />
                        </div>
                      )}
                      <div className="flex min-w-0 flex-1 flex-col justify-between p-5 sm:p-6">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                              {newsArticles[0].sourceIcon} {newsArticles[0].source}
                            </span>
                            <span className="text-slate-500">{newsArticles[0].timeAgo}</span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-500">{newsArticles[0].readTime} min read</span>
                          </div>
                          <h3 className="mt-2.5 break-words text-lg font-extrabold leading-tight text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition sm:text-xl">
                            {newsArticles[0].title}
                          </h3>
                          <p className="mt-2 line-clamp-3 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {newsArticles[0].description}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition">
                          <span>Read Full Article</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </div>
                      </div>
                    </a>

                    {/* NEWS GRID */}
                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {newsArticles.slice(1).map((article) => (
                        <a
                          key={article.id}
                          href={article.link}
                          target="_blank"
                          rel="noreferrer"
                          className="glass-card group flex min-w-0 flex-col overflow-hidden rounded-2xl transition hover:border-emerald-500/30"
                        >
                          {article.image ? (
                            <div className="relative h-40 w-full overflow-hidden">
                              <img
                                src={article.image}
                                alt={article.title}
                                className="h-full w-full object-cover transition group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                              {article.isLive && (
                                <div className="absolute top-2 right-2 rounded-full bg-red-600/80 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-sm">
                                  LIVE
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="relative flex h-32 w-full items-center justify-center bg-gradient-to-br from-slate-200/80 to-slate-100 dark:from-slate-800/50 dark:to-navy-950">
                              <Newspaper className="h-10 w-10 text-emerald-500/30" />
                              {article.isLive && (
                                <div className="absolute top-2 right-2 rounded-full bg-red-600/80 px-2 py-0.5 text-[9px] font-bold text-white">
                                  LIVE
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                  {article.sourceIcon} {article.source}
                                </span>
                                <span className="text-slate-500">{article.timeAgo}</span>
                              </div>
                              <h4 className="mt-1.5 line-clamp-2 break-words text-sm font-bold leading-snug text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition">
                                {article.title}
                              </h4>
                              {article.description && (
                                <p className="mt-1.5 line-clamp-2 break-words text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                                  {article.description}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-slate-200 dark:border-white/5 pt-2.5 text-[10px] text-slate-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3 shrink-0" />
                                {article.readTime} min read
                              </span>
                              <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition">
                                Read <ExternalLink className="h-3 w-3 shrink-0" />
                              </span>
                            </div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Empty state */
                  <div className="glass-panel rounded-2xl border-dashed py-14 text-center px-4">
                    <Newspaper className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500" />
                    <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      No news articles available right now
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try refreshing the feed or clearing your search term.
                    </p>
                    <button
                      type="button"
                      onClick={() => { setQuery(""); fetchNews("", "all"); }}
                      className="mt-4 rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:border-emerald-500/50"
                    >
                      Refresh Feed
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* DIRECTORY VIEW */
            <div>
              {/* SEARCH & FILTERS BAR */}
              <div className="glass-panel rounded-2xl p-4 sm:p-5">
                <form onSubmit={handleSearch} className="flex flex-col gap-3 lg:flex-row lg:items-center">
                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={`Search ${activeTab} by name, country, club, or tags...`}
                      className="h-11 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950/80 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-emerald-400"
                    />
                  </div>

                  {/* Filter Selectors */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Region Filter */}
                    <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950/80 px-3 py-2 text-xs">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <select
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value)}
                        className="min-w-0 bg-transparent text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
                      >
                        {regions.map((reg) => (
                          <option key={reg} value={reg} className="bg-white dark:bg-navy-900 text-slate-900 dark:text-white">
                            {reg === "ALL" ? "All Regions" : reg}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Opportunity Type Filter (when in opportunities) */}
                    {activeTab === "opportunities" && (
                      <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950/80 px-3 py-2 text-xs">
                        <Flame className="h-3.5 w-3.5 shrink-0 text-amber-500 dark:text-amber-400" />
                        <select
                          value={selectedOppType}
                          onChange={(e) => setSelectedOppType(e.target.value)}
                          className="min-w-0 bg-transparent text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
                        >
                          {opportunityTypes.map((opt) => (
                            <option key={opt.id} value={opt.id} className="bg-white dark:bg-navy-900 text-slate-900 dark:text-white">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Position Filter (when in opportunities or talents) */}
                    {(activeTab === "opportunities" || activeTab === "talents") && (
                      <div className="flex min-w-0 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950/80 px-3 py-2 text-xs">
                        <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <select
                          value={selectedPosition}
                          onChange={(e) => setSelectedPosition(e.target.value)}
                          className="min-w-0 bg-transparent text-slate-700 dark:text-slate-200 outline-none cursor-pointer"
                        >
                          {positionsList.map((pos) => (
                            <option key={pos.id} value={pos.id} className="bg-white dark:bg-navy-900 text-slate-900 dark:text-white">
                              {pos.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow transition hover:bg-emerald-400 disabled:opacity-50"
                    >
                      {loading ? "Filtering..." : "Apply Filters"}
                    </button>

                    {(query || selectedRegion !== "ALL" || selectedOppType !== "ALL" || selectedPosition !== "ALL") && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="rounded-xl border border-slate-200 dark:border-white/10 px-3 py-2.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* FEEDBACK MESSAGE */}
              {message && (
                <div className="mt-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] p-4 text-xs text-slate-700 dark:text-slate-300">
                  {message}
                </div>
              )}

              {/* DIRECTORY CARDS GRID */}
              <div className="mt-6">
                {loading ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="glass-card animate-pulse rounded-2xl p-6">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-200 dark:bg-white/5" />
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-white/5" />
                            <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-white/5" />
                          </div>
                        </div>
                        <div className="mt-4 h-12 rounded bg-slate-200 dark:bg-white/5" />
                      </div>
                    ))}
                  </div>
                ) : results.length > 0 ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((item) => (
                      <article
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className="glass-card group flex min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5 transition duration-200"
                      >
                        <div className="min-w-0">
                          {/* Header row */}
                          <div className="flex min-w-0 items-start justify-between gap-2.5">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-white/10"
                                />
                              ) : (
                                <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 font-black text-emerald-600 dark:text-emerald-300">
                                  {getInitials(item.name)}
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <h3 className="truncate font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition">
                                    {item.name}
                                  </h3>
                                  {item.verified && (
                                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                                  )}
                                </div>
                                {item.subtitle && (
                                  <p className="truncate text-xs font-medium text-emerald-600 dark:text-emerald-400/90">
                                    {item.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>
                            {item.badge && (
                              <span className="max-w-[115px] shrink-0 truncate rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                {item.badge}
                              </span>
                            )}
                          </div>

                          {/* Body description */}
                          {item.detail && (
                            <p className="mt-3.5 line-clamp-2 break-words text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                              {item.detail}
                            </p>
                          )}

                          {/* Attribute tags (Positions, Skills, or Programmes) */}
                          <div className="mt-3.5 flex flex-wrap gap-1.5">
                            {item.positions?.slice(0, 3).map((pos) => (
                              <span
                                key={pos}
                                className="max-w-full truncate rounded-md bg-slate-200/70 dark:bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-300"
                              >
                                {pos.replace(/_/g, " ")}
                              </span>
                            ))}
                            {item.skills?.slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="max-w-full truncate rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300"
                              >
                                {skill}
                              </span>
                            ))}
                            {item.facilities?.slice(0, 2).map((fac) => (
                              <span
                                key={fac}
                                className="max-w-full truncate rounded-md bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-300"
                              >
                                {fac}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-white/5 pt-3 text-[11px] text-slate-500 dark:text-slate-400">
                          {item.deadline ? (
                            <span className="flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                              Closes: {new Date(item.deadline).toLocaleDateString()}
                            </span>
                          ) : item.location ? (
                            <span className="flex min-w-0 items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0 text-slate-400 dark:text-slate-500" />
                              <span className="truncate max-w-[160px]">{item.location}</span>
                            </span>
                          ) : (
                            <span className="text-slate-500">Verified Dossier</span>
                          )}

                          <span className="flex shrink-0 items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition">
                            View Details <ChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="glass-panel rounded-2xl border-dashed py-14 text-center px-4">
                    <Compass className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500" />
                    <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      No records found matching current query or filters
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try broadening your search term or reset filters.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:border-emerald-500/50"
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* DETAIL MODAL / DRAWER */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 dark:bg-black/80 p-3 sm:p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-8 shadow-2xl border border-slate-200 dark:border-white/15">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                setSelectedItem(null);
                setIsApplying(false);
              }}
              className="absolute right-4 top-4 sm:right-5 sm:top-5 rounded-full p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-start gap-3.5 sm:gap-4">
              {selectedItem.image ? (
                <img
                  src={selectedItem.image}
                  alt={selectedItem.name}
                  className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-white/15"
                />
              ) : (
                <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-300">
                  {getInitials(selectedItem.name)}
                </div>
              )}
              <div className="min-w-0 flex-1 pr-8">
                <div className="flex items-center gap-2">
                  <h2 className="break-words text-lg font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                    {selectedItem.name}
                  </h2>
                  {selectedItem.verified && (
                    <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-500 dark:text-emerald-400" />
                  )}
                </div>
                {selectedItem.subtitle && (
                  <p className="mt-1 break-words text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {selectedItem.subtitle}
                  </p>
                )}
                {selectedItem.badge && (
                  <span className="mt-2 inline-block rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {selectedItem.badge}
                  </span>
                )}
              </div>
            </div>

            {/* Modal Body */}
            <div className="mt-6 space-y-5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedItem.detail && (
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                    Overview
                  </h4>
                  <p className="mt-1.5 break-words text-sm text-slate-600 dark:text-slate-300 leading-normal">
                    {selectedItem.detail}
                  </p>
                </div>
              )}

              {/* Positions Needed or Played */}
              {selectedItem.positions && selectedItem.positions.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                    Positions
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedItem.positions.map((pos) => (
                      <span
                        key={pos}
                        className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300"
                      >
                        {pos.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Skills & Attributes */}
              {selectedItem.skills && selectedItem.skills.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                    Core Skills & Attributes
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedItem.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 px-3 py-1 font-medium text-slate-700 dark:text-slate-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Facilities or Programmes */}
              {selectedItem.facilities && selectedItem.facilities.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                    Elite Facilities
                  </h4>
                  <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {selectedItem.facilities.map((fac) => (
                      <li key={fac} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                        <span className="break-words">{fac}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Opportunity Requirements & Metadata */}
              {selectedItem.meta?.applicationRequirements && (
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-4">
                  <h4 className="font-bold text-amber-600 dark:text-amber-300 uppercase tracking-wider text-[11px]">
                    Application Requirements
                  </h4>
                  <p className="mt-1.5 break-words text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedItem.meta.applicationRequirements}
                  </p>
                </div>
              )}

              {/* Location & Contact Info */}
              {(selectedItem.location || selectedItem.contactEmail) && (
                <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 dark:border-white/10 pt-4 text-xs text-slate-500 dark:text-slate-400">
                  {selectedItem.location && (
                    <span className="flex items-center gap-1.5 break-words">
                      <MapPin className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                      {selectedItem.location}
                    </span>
                  )}
                  {selectedItem.contactEmail && (
                    <span className="flex items-center gap-1.5 break-all">
                      <Send className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                      {selectedItem.contactEmail}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* TRIAL APPLICATION FORM (Expandable) */}
            {isApplying ? (
              <form onSubmit={handleApplySubmit} className="mt-6 border-t border-slate-200 dark:border-white/10 pt-5 space-y-3">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  Apply for: <span className="text-emerald-600 dark:text-emerald-400">{selectedItem.name}</span>
                </h4>
                {applySuccess ? (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 dark:bg-emerald-500/20 p-4 text-center text-xs font-bold text-emerald-700 dark:text-emerald-200">
                    Application successfully registered! The scouting coordinators will contact your representative.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Player Full Name</label>
                        <input
                          required
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          placeholder="e.g. Samuel Okafor"
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950 px-3 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Age & Year of Birth</label>
                        <input
                          required
                          value={applicantAge}
                          onChange={(e) => setApplicantAge(e.target.value)}
                          placeholder="e.g. 18 (2008)"
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950 px-3 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Highlight Video Link (YouTube / Vimeo / Drive)</label>
                      <input
                        required
                        type="url"
                        value={applicantVideo}
                        onChange={(e) => setApplicantVideo(e.target.value)}
                        placeholder="https://youtube.com/watch?v=..."
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950 px-3 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Contact Email / Phone / Agent</label>
                      <input
                        required
                        value={applicantContact}
                        onChange={(e) => setApplicantContact(e.target.value)}
                        placeholder="contact@agent.com or +234..."
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-950 px-3 text-xs text-slate-900 dark:text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-2.5 px-4 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110"
                      >
                        Submit Official Application
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsApplying(false)}
                        className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </form>
            ) : (
              /* Modal Actions */
              <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 dark:border-white/10 pt-5">
                {selectedItem.type === "opportunity" ? (
                  <button
                    type="button"
                    onClick={() => setIsApplying(true)}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:brightness-110"
                  >
                    <Flame className="h-4 w-4" />
                    <span>Apply for this Trial</span>
                  </button>
                ) : selectedItem.url ? (
                  <a
                    href={selectedItem.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-2.5 text-xs font-bold text-slate-950 shadow hover:brightness-110"
                  >
                    <span>Visit Official Portal</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      alert(`Dossier saved to shortlists: ${selectedItem.name}`);
                    }}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-2.5 text-xs font-bold text-slate-950 shadow hover:brightness-110"
                  >
                    <Star className="h-4 w-4" />
                    <span>Save to Scouting Shortlist</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-navy-950 py-12 px-4 sm:px-8 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 font-black">
              Z
            </div>
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-300">Z-SPORTS CENTRE</p>
              <p className="text-[11px] text-slate-500">The Global Gateway for Football Talent & Scouting</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 sm:gap-6 text-slate-600 dark:text-slate-400">
            <button onClick={() => setActiveTab("opportunities")} className="hover:text-emerald-600 dark:hover:text-emerald-400">Trials</button>
            <button onClick={() => setActiveTab("talents")} className="hover:text-emerald-600 dark:hover:text-emerald-400">Talent Radar</button>
            <button onClick={() => setActiveTab("academies")} className="hover:text-emerald-600 dark:hover:text-emerald-400">Academies</button>
            <button onClick={() => setActiveTab("clubs")} className="hover:text-emerald-600 dark:hover:text-emerald-400">Clubs</button>
            <button onClick={() => setActiveTab("news")} className="hover:text-emerald-600 dark:hover:text-emerald-400">News</button>
            <button onClick={() => setActiveTab("account")} className="hover:text-emerald-600 dark:hover:text-emerald-400">Scout Portal</button>
          </div>
          <p>© 2026 Z-Sports Centre. Public and shared worldwide.</p>
        </div>
      </footer>
    </main>
  );
}
