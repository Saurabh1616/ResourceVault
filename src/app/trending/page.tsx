import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { ResourceCard } from "@/components/ResourceCard";
import { TrendingUp, Sparkles } from "lucide-react";


export default async function TrendingPage() {
  const trendingResources = await db.resource.findMany({
    where: { status: "APPROVED", isTrending: true },
    orderBy: [{ viewsCount: "desc" }, { bookmarkCount: "desc" }],
    include: {
      category: { select: { name: true, slug: true, icon: true } },
      resourceTags: { include: { tag: true } },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 mb-3">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Real-time Momentum</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Trending Digital Resources
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Ranked by genuine community bookmarks, visits, reviews, and contributor engagement.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trendingResources.map((res) => (
          <ResourceCard key={res.id} resource={res} />
        ))}
      </div>
    </div>
  );
}
