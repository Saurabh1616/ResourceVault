import React from "react";
import { db } from "@/lib/db";
import { CompareClient } from "@/components/CompareClient";
import { GitCompare } from "lucide-react";

interface ComparePageProps {
  searchParams: Promise<{ r?: string }>;
}

export default async function ComparePage(props: ComparePageProps) {
  const searchParams = await props.searchParams;
  const rawQuery = searchParams.r || "github,supabase";
  const slugs = rawQuery.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);

  const [selectedResources, availableResources] = await Promise.all([
    db.resource.findMany({
      where: { slug: { in: slugs } },
      include: {
        category: { select: { name: true } },
        subcategory: { select: { name: true } },
      },
    }),
    db.resource.findMany({
      where: { status: "APPROVED" },
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        slug: true,
        category: { select: { name: true } },
      },
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
          <GitCompare className="w-3.5 h-3.5" />
          <span>Side-by-Side Analysis</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Compare Digital Resources
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Compare pricing structures, open-source licensing, certification options, and ratings to pick what fits your workflow.
        </p>
      </div>

      <CompareClient
        initialSelected={selectedResources as any}
        availableResources={availableResources}
      />
    </div>
  );
}
