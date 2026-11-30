import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { CategoryCard } from "@/components/CategoryCard";
import { Layers, ArrowRight } from "lucide-react";


export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      subcategories: true,
      _count: {
        select: { resources: { where: { status: "APPROVED" } } },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-3">
          <Layers className="w-3.5 h-3.5" />
          <span>Curated Disciplines</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Browse All 16 Categories
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Find exactly what you need across development, AI, design, datasets, career preparation, and open-source ecosystems.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {categories.map((category) => (
          <div key={category.id} className="flex flex-col">
            <CategoryCard category={category} />
            {category.subcategories && category.subcategories.length > 0 && (
              <div className="mt-2 px-3 py-2 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200/50 dark:border-slate-800/50 flex flex-wrap gap-1.5 text-[11px]">
                {category.subcategories.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/explore?category=${category.slug}&subcategory=${sub.slug}`}
                    className="text-slate-500 hover:text-emerald-500 transition"
                  >
                    • {sub.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
