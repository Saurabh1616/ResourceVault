"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Filter,
  X,
  RotateCcw,
  Search,
  Check,
  ChevronDown,
  Clock,
  History,
  SlidersHorizontal,
} from "lucide-react";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  _count?: { resources: number };
}

interface ExploreFiltersProps {
  categories: CategoryOption[];
  totalResults: number;
}

export function ExploreFilters({ categories, totalResults }: ExploreFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Active filter values from URL
  const currentQuery = searchParams.get("q") || "";
  const currentCategory = searchParams.get("category") || "";
  const currentPricing = searchParams.get("pricing") || "";
  const currentType = searchParams.get("type") || "";
  const currentSkill = searchParams.get("skill") || "";
  const currentVerification = searchParams.get("verification") || "";
  const currentSort = searchParams.get("sort") || "most-popular";
  const isOpenSource = searchParams.get("open_source") === "true";
  const isNoSignup = searchParams.get("no_signup") === "true";
  const isOffline = searchParams.get("offline") === "true";
  const isCertified = searchParams.get("certified") === "true";
  const isEditorsPick = searchParams.get("editors_pick") === "true";

  const [searchInput, setSearchInput] = useState(currentQuery);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Sync search input if URL changes
  useEffect(() => {
    setSearchInput(currentQuery);
  }, [currentQuery]);

  // Load and update search history in localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("rv_search_history");
      if (stored) {
        setSearchHistory(JSON.parse(stored));
      }
    } catch {}
  }, []);

  const saveToHistory = (query: string) => {
    if (!query.trim() || query.length < 2) return;
    try {
      const filtered = searchHistory.filter((item) => item.toLowerCase() !== query.toLowerCase());
      const updated = [query, ...filtered].slice(0, 5);
      setSearchHistory(updated);
      localStorage.setItem("rv_search_history", JSON.stringify(updated));
    } catch {}
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("rv_search_history");
  };

  // Helper to push URL param changes
  const updateParams = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page"); // Reset page on filter change

    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === "" || val === "false") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      saveToHistory(searchInput.trim());
    }
    updateParams({ q: searchInput.trim() || null });
    setShowHistory(false);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    router.push(pathname);
  };

  const hasActiveFilters =
    Boolean(currentQuery) ||
    Boolean(currentCategory) ||
    Boolean(currentPricing) ||
    Boolean(currentType) ||
    Boolean(currentSkill) ||
    Boolean(currentVerification) ||
    isOpenSource ||
    isNoSignup ||
    isOffline ||
    isCertified ||
    isEditorsPick;

  return (
    <>
      {/* Top Search & Filter Bar */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input with History */}
          <div className="relative flex-1 max-w-xl">
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onFocus={() => setShowHistory(true)}
                placeholder="Search by keyword, technology, tag or use case..."
                className="w-full pl-10 pr-20 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    updateParams({ q: null });
                  }}
                  className="absolute inset-y-0 right-10 pr-2 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="absolute inset-y-1 right-1 px-3 flex items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition"
              >
                Search
              </button>
            </form>

            {/* Search History Dropdown */}
            {showHistory && searchHistory.length > 0 && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowHistory(false)}
                />
                <div className="absolute left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-40 p-2">
                  <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <span className="flex items-center gap-1">
                      <History className="w-3 h-3" /> Recent Searches
                    </span>
                    <button
                      onClick={clearHistory}
                      className="text-slate-400 hover:text-red-500 transition"
                    >
                      Clear
                    </button>
                  </div>
                  {searchHistory.map((item) => (
                    <button
                      key={item}
                      onClick={() => {
                        setSearchInput(item);
                        updateParams({ q: item });
                        setShowHistory(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between group"
                    >
                      <span>{item}</span>
                      <Search className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right Action: Mobile filter toggle & Sort Dropdown */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters {hasActiveFilters && "•"}</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 hidden sm:inline">Sort:</span>
              <select
                value={currentSort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="most-popular">Most Popular</option>
                <option value="highest-rated">Highest Rated</option>
                <option value="recently-added">Recently Added</option>
                <option value="most-saved">Most Saved</option>
                <option value="editors-pick">Editor&apos;s Picks</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap text-xs pt-1">
            <span className="text-slate-400 font-medium">Active:</span>

            {currentQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                &ldquo;{currentQuery}&rdquo;
                <button onClick={() => updateParams({ q: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {currentCategory && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                {categories.find((c) => c.slug === currentCategory)?.name || currentCategory}
                <button onClick={() => updateParams({ category: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {currentPricing && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                Pricing: {currentPricing}
                <button onClick={() => updateParams({ pricing: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {currentType && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-500/10 text-slate-600 dark:text-slate-300 border border-slate-500/20">
                Type: {currentType}
                <button onClick={() => updateParams({ type: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {currentSkill && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                Level: {currentSkill}
                <button onClick={() => updateParams({ skill: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {isOpenSource && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                Open Source
                <button onClick={() => updateParams({ open_source: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {isNoSignup && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                No Sign-up
                <button onClick={() => updateParams({ no_signup: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {isCertified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                Certification Available
                <button onClick={() => updateParams({ certified: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            {isOffline && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400">
                Offline Available
                <button onClick={() => updateParams({ offline: null })}>
                  <X className="w-3 h-3 hover:text-red-500" />
                </button>
              </span>
            )}

            <button
              onClick={clearAllFilters}
              className="text-xs text-red-500 hover:underline font-semibold ml-2 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset All
            </button>
          </div>
        )}
      </div>

      {/* Desktop Filter Sidebar Container (or mobile drawer) */}
      <div
        className={`${
          mobileOpen
            ? "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center"
            : "hidden lg:block"
        }`}
      >
        <div
          className={`${
            mobileOpen
              ? "bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800"
              : "space-y-6"
          }`}
        >
          {mobileOpen && (
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-500" /> Filter Directory
              </h3>
              <button onClick={() => setMobileOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* 1. Category Filter */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-2.5">
              Categories
            </h4>
            <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
              <button
                onClick={() => updateParams({ category: null })}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition ${
                  !currentCategory
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <span>All Categories</span>
                <span>{totalResults}</span>
              </button>
              {categories.map((cat) => {
                const isSelected = currentCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    onClick={() => updateParams({ category: isSelected ? null : cat.slug })}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition ${
                      isSelected
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="truncate pr-2">{cat.name}</span>
                    <span className="text-[11px] text-slate-400">{cat._count?.resources ?? 0}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Pricing Filter */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-2.5">
              Pricing Model
            </h4>
            <div className="space-y-1.5">
              {[
                { label: "All Pricing", value: "" },
                { label: "100% Free", value: "FREE" },
                { label: "Freemium", value: "FREEMIUM" },
                { label: "Free Trial", value: "FREE_TRIAL" },
                { label: "Paid", value: "PAID" },
              ].map((tier) => (
                <label
                  key={tier.value}
                  className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <input
                    type="radio"
                    name="pricing"
                    checked={currentPricing === tier.value}
                    onChange={() => updateParams({ pricing: tier.value || null })}
                    className="accent-emerald-500"
                  />
                  <span>{tier.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 3. Resource Type */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-2.5">
              Resource Type
            </h4>
            <div className="space-y-1.5">
              {[
                { label: "All Types", value: "" },
                { label: "Courses", value: "COURSE" },
                { label: "Software & Desktop", value: "SOFTWARE" },
                { label: "APIs & Services", value: "API" },
                { label: "Templates & Kits", value: "TEMPLATE" },
                { label: "Datasets", value: "DATASET" },
                { label: "Developer Tools", value: "TOOL" },
                { label: "Documentation", value: "DOCUMENTATION" },
              ].map((t) => (
                <label
                  key={t.value}
                  className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <input
                    type="radio"
                    name="resourceType"
                    checked={currentType === t.value}
                    onChange={() => updateParams({ type: t.value || null })}
                    className="accent-emerald-500"
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 4. Skill Level */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-2.5">
              Skill Level
            </h4>
            <div className="space-y-1.5">
              {[
                { label: "All Levels", value: "" },
                { label: "Beginner Friendly", value: "BEGINNER" },
                { label: "Intermediate", value: "INTERMEDIATE" },
                { label: "Advanced", value: "ADVANCED" },
              ].map((lvl) => (
                <label
                  key={lvl.value}
                  className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <input
                    type="radio"
                    name="skillLevel"
                    checked={currentSkill === lvl.value}
                    onChange={() => updateParams({ skill: lvl.value || null })}
                    className="accent-emerald-500"
                  />
                  <span>{lvl.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 5. Special Features & Verification */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-2.5">
              Verification & Features
            </h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentVerification === "VERIFIED"}
                  onChange={(e) => updateParams({ verification: e.target.checked ? "VERIFIED" : null })}
                  className="rounded accent-emerald-500"
                />
                <span>Verified by Team</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOpenSource}
                  onChange={(e) => updateParams({ open_source: e.target.checked ? "true" : null })}
                  className="rounded accent-emerald-500"
                />
                <span>Open Source Code</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNoSignup}
                  onChange={(e) => updateParams({ no_signup: e.target.checked ? "true" : null })}
                  className="rounded accent-emerald-500"
                />
                <span>No Sign-up Required</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCertified}
                  onChange={(e) => updateParams({ certified: e.target.checked ? "true" : null })}
                  className="rounded accent-emerald-500"
                />
                <span>Certification Available</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOffline}
                  onChange={(e) => updateParams({ offline: e.target.checked ? "true" : null })}
                  className="rounded accent-emerald-500"
                />
                <span>Offline Available</span>
              </label>
            </div>
          </div>

          {mobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className="w-full mt-4 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
            >
              Apply Filters
            </button>
          )}
        </div>
      </div>
    </>
  );
}
