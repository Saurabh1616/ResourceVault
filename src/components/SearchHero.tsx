"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  FolderTree,
  Send,
  CheckCircle2,
} from "lucide-react";

interface SearchSuggestion {
  id: string;
  title: string;
  slug: string;
  pricing: string;
  category?: { name: string } | null;
}

interface StatsProps {
  totalResources: number;
  totalCategories: number;
  totalSubmissions: number;
  verifiedResources: number;
}

export function SearchHero({ stats }: { stats: StatsProps }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Live auto-suggestions query
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
          setIsOpen(true);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      router.push("/explore");
    } else {
      router.push(`/explore?q=${encodeURIComponent(query.trim())}`);
    }
    setIsOpen(false);
  };

  const trendingTags = ["React", "Python", "Local LLM", "Figma", "Open Source", "Algorithms", "Tailwind"];

  return (
    <div className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden text-center">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-emerald-500/10 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Subtle pill badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mb-6 animate-in fade-in">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Curated & Community Vetted Free Digital Catalog</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
          Everything You Need to Learn, Build & Create.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">
            For Free.
          </span>
        </h1>

        {/* Supporting Text */}
        <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Discover handpicked courses, developer tools, APIs, templates, datasets, and thousands of useful resources — all in one place.
        </p>

        {/* Search Bar Form with Live Autocomplete */}
        <div ref={dropdownRef} className="mt-8 max-w-2xl mx-auto relative">
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex items-center shadow-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus-within:border-emerald-500 dark:focus-within:border-emerald-500 transition p-1.5"
          >
            <div className="pl-3.5 pr-2 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => query.length >= 2 && setIsOpen(true)}
              placeholder="Search 1,000+ free tools, tutorials, datasets, APIs..."
              className="w-full py-2.5 text-sm sm:text-base bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition shadow-sm"
            >
              <span>Search</span>
              <ArrowRight className="w-4 h-4 hidden sm:block" />
            </button>
          </form>

          {/* Autocomplete Dropdown */}
          {isOpen && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50 text-left">
              <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                Matching Resources
              </div>
              <div className="max-h-64 overflow-y-auto">
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    href={`/resources/${item.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-emerald-500 transition">
                        {item.title}
                      </p>
                      {item.category && (
                        <p className="text-xs text-slate-400">{item.category.name}</p>
                      )}
                    </div>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      {item.pricing}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="p-2 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-center">
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  View all results for &ldquo;{query}&rdquo; →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Tag Pills */}
        <div className="mt-4 flex items-center justify-center gap-1.5 flex-wrap text-xs text-slate-500">
          <span className="font-medium mr-1 text-slate-400">Popular:</span>
          {trendingTags.map((tag) => (
            <Link
              key={tag}
              href={`/explore?tag=${encodeURIComponent(tag.toLowerCase())}`}
              className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
            >
              {tag}
            </Link>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/explore"
            className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition shadow-md"
          >
            Explore Resources
          </Link>
          <Link
            href="/submit"
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Submit a Resource
          </Link>
        </div>

        {/* Real Live Database Statistics */}
        <div className="mt-14 pt-8 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats.totalResources}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Total Resources
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats.totalCategories}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-center gap-1">
              <FolderTree className="w-3.5 h-3.5 text-blue-500" />
              Core Categories
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats.totalSubmissions}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-center gap-1">
              <Send className="w-3.5 h-3.5 text-purple-500" />
              Submissions
            </div>
          </div>

          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {stats.verifiedResources}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Verified Entries
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
