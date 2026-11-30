import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { SearchHero } from "@/components/SearchHero";
import { CategoryCard } from "@/components/CategoryCard";
import { ResourceCard } from "@/components/ResourceCard";
import {
  TrendingUp,
  Sparkles,
  Clock,
  Award,
  ArrowRight,
  PlusCircle,
  ShieldCheck,
  Layers,
} from "lucide-react";


export default async function HomePage() {
  // Query actual database records
  const [
    totalResources,
    totalCategories,
    totalSubmissions,
    verifiedResources,
    categories,
    trendingResources,
    recentlyAdded,
    communityFavorites,
  ] = await Promise.all([
    db.resource.count({ where: { status: "APPROVED" } }),
    db.category.count(),
    db.submission.count(),
    db.resource.count({
      where: { status: "APPROVED", verificationStatus: "VERIFIED" },
    }),
    db.category.findMany({
      orderBy: { displayOrder: "asc" },
      take: 10,
      include: {
        _count: {
          select: { resources: { where: { status: "APPROVED" } } },
        },
      },
    }),
    db.resource.findMany({
      where: { status: "APPROVED", isTrending: true },
      take: 6,
      orderBy: { viewsCount: "desc" },
      include: {
        category: { select: { name: true, slug: true, icon: true } },
        resourceTags: { include: { tag: true } },
      },
    }),
    db.resource.findMany({
      where: { status: "APPROVED" },
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true, slug: true, icon: true } },
        resourceTags: { include: { tag: true } },
      },
    }),
    db.resource.findMany({
      where: { status: "APPROVED", totalReviews: { gt: 0 } },
      take: 6,
      orderBy: [{ averageRating: "desc" }, { totalReviews: "desc" }],
      include: {
        category: { select: { name: true, slug: true, icon: true } },
        resourceTags: { include: { tag: true } },
      },
    }),
  ]);

  const stats = {
    totalResources,
    totalCategories,
    totalSubmissions,
    verifiedResources,
  };

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Hero Section */}
      <SearchHero stats={stats} />

      {/* 2. Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4" />
              <span>Curated Disciplines</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Featured Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 hover:underline"
          >
            <span>View all 16 categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </section>

      {/* 3. Trending Resources */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>Community Momentum</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Trending Resources
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Most actively saved, reviewed, and visited resources this week.
            </p>
          </div>
          <Link
            href="/trending"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 hover:underline"
          >
            <span>Explore all trending</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trendingResources.map((res) => (
            <ResourceCard key={res.id} resource={res} />
          ))}
        </div>
      </section>

      {/* 4. Community Favorites */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-1">
              <Award className="w-4 h-4" />
              <span>Highest Rated</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Community Favorites
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Resources with the strongest combination of verified quality and genuine user feedback.
            </p>
          </div>
          <Link
            href="/explore?sort=highest-rated"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 hover:underline"
          >
            <span>View top rated</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {communityFavorites.map((res) => (
            <ResourceCard key={res.id} resource={res} />
          ))}
        </div>
      </section>

      {/* 5. Recently Added */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
              <Clock className="w-4 h-4" />
              <span>Fresh Additions</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Recently Approved
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Freshly vetted resources approved by our community moderators.
            </p>
          </div>
          <Link
            href="/explore?sort=recently-added"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 hover:underline"
          >
            <span>Browse latest additions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentlyAdded.map((res) => (
            <ResourceCard key={res.id} resource={res} />
          ))}
        </div>
      </section>

      {/* 6. Community Contribution CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 dark:from-slate-900 dark:to-slate-950 border border-slate-700/60 p-8 sm:p-12 text-center text-white shadow-2xl">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-emerald-500/20 blur-[90px] rounded-full pointer-events-none" />
          <div className="inline-flex p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Found something genuinely useful?
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-300 max-w-xl mx-auto">
            Share it with thousands of students, developers, and creators. Help keep the web open, useful, and free.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              Submit a Resource
            </Link>
            <Link
              href="/explore"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition border border-slate-700"
            >
              Explore Directory
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
