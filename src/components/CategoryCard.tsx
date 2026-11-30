import React from "react";
import Link from "next/link";
import { CategoryIcon } from "./CategoryIcon";
import { ArrowUpRight } from "lucide-react";

interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    icon?: string | null;
    color?: string | null;
    _count?: {
      resources: number;
    };
  };
}

export function CategoryCard({ category }: CategoryCardProps) {
  const count = category._count?.resources ?? 0;

  return (
    <Link
      href={`/explore?category=${category.slug}`}
      className="group relative flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 hover:shadow-lg transition-all duration-200"
    >
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 group-hover:bg-emerald-500 group-hover:text-white transition duration-200">
            <CategoryIcon name={category.icon} className="w-5 h-5" />
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
        </div>

        <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition leading-snug">
          {category.name}
        </h3>

        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {category.description || "Discover high-quality free tools, libraries, and guides."}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <span>{count} {count === 1 ? "resource" : "resources"}</span>
        <span className="text-emerald-600 dark:text-emerald-400 font-medium group-hover:underline">
          Explore →
        </span>
      </div>
    </Link>
  );
}
