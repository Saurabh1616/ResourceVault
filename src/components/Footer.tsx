"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, Heart, ShieldCheck, ExternalLink, Activity } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Resource<span className="text-emerald-500">Vault</span>
              </span>
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Discover. Learn. Build. For Free. The community-powered directory of high-quality free digital resources, developer tools, datasets, and courses.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              All services operational & verified
            </div>
          </div>

          {/* Quick Discover Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Discover
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/explore" className="hover:text-emerald-500 transition">
                  Explore All Resources
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-500 transition">
                  Browse 16 Categories
                </Link>
              </li>
              <li>
                <Link href="/trending" className="hover:text-emerald-500 transition">
                  Trending Tools & Tutorials
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-emerald-500 transition">
                  Curated Collections
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-emerald-500 transition">
                  Resource Comparison
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Categories */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Top Categories
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/explore?category=free-online-courses" className="hover:text-emerald-500 transition">
                  Free Online Courses
                </Link>
              </li>
              <li>
                <Link href="/explore?category=developer-tools" className="hover:text-emerald-500 transition">
                  Developer Tools & IDEs
                </Link>
              </li>
              <li>
                <Link href="/explore?category=ai-tools" className="hover:text-emerald-500 transition">
                  AI Tools & Local LLMs
                </Link>
              </li>
              <li>
                <Link href="/explore?category=datasets" className="hover:text-emerald-500 transition">
                  Open ML Datasets
                </Link>
              </li>
              <li>
                <Link href="/explore?category=icons-fonts-illustrations" className="hover:text-emerald-500 transition">
                  Icons, Fonts & Vectors
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Moderation */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Community & Safety
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/submit" className="hover:text-emerald-500 transition">
                  Submit a Free Resource
                </Link>
              </li>
              <li>
                <Link href="/health" className="hover:text-emerald-500 transition flex items-center gap-1">
                  <Activity className="w-3 h-3 text-emerald-500" />
                  Link Health Monitor
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-emerald-500 transition">
                  Sign In / Quick Demo
                </Link>
              </li>
              <li className="text-[11px] text-slate-500 dark:text-slate-500 pt-2 leading-normal">
                External resource links always open directly to official provider websites in a new tab.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} ResourceVault. Built with precision for the global developer and creator community.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Verified & SSRF Protected
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
