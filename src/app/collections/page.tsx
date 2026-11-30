import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { FolderHeart, Users, Layers, ArrowRight, Sparkles } from "lucide-react";

export default async function CollectionsIndexPage() {
  const collections = await db.collection.findMany({
    where: { isPublic: true },
    orderBy: { followersCount: "desc" },
    include: {
      user: { select: { name: true, username: true, avatarUrl: true } },
      _count: { select: { resources: true } },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-3">
          <FolderHeart className="w-3.5 h-3.5" />
          <span>Curated Toolkits</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Community Collections
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Handpicked starter packs, roadmaps, and specialized toolkits organized by developers and educators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((col) => (
          <Link
            key={col.id}
            href={`/collections/${col.slug}`}
            className="group flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 hover:shadow-xl transition-all duration-200"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 group-hover:bg-emerald-500 group-hover:text-white transition duration-200">
                  <FolderHeart className="w-5 h-5" />
                </div>
                <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  {col._count.resources} items
                </span>
              </div>

              <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition leading-snug">
                {col.name}
              </h3>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {col.description || "A curated selection of free tools, courses, and digital assets."}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex items-center justify-center text-[10px] font-bold">
                  {col.user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={col.user.avatarUrl} alt={col.user.name} className="w-full h-full object-cover" />
                  ) : (
                    col.user.name.charAt(0)
                  )}
                </div>
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                  {col.user.name}
                </span>
              </div>

              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition flex items-center gap-1">
                Explore <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
