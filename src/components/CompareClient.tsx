"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GitCompare,
  Plus,
  X,
  Star,
  ExternalLink,
  ShieldCheck,
  Check,
  Minus,
} from "lucide-react";
import { VerificationBadge, PricingBadge, SkillBadge } from "./Badge";

interface CompareResource {
  id: string;
  title: string;
  slug: string;
  url: string;
  logoUrl?: string | null;
  pricing: string;
  skillLevel: string;
  resourceType: string;
  platforms?: string | null;
  isOpenSource: boolean;
  githubUrl?: string | null;
  noSignupRequired: boolean;
  isOfflineAvailable: boolean;
  hasCertification: boolean;
  verificationStatus: string;
  averageRating: number;
  totalReviews: number;
  category: { name: string };
  subcategory?: { name: string } | null;
}

interface CompareClientProps {
  initialSelected: CompareResource[];
  availableResources: Array<{ id: string; title: string; slug: string; category: { name: string } }>;
}

export function CompareClient({ initialSelected, availableResources }: CompareClientProps) {
  const [selected, setSelected] = useState<CompareResource[]>(initialSelected);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const addResource = async (resSummary: { id: string; slug: string }) => {
    if (selected.length >= 3) {
      alert("You can compare up to 3 resources simultaneously.");
      return;
    }
    try {
      const res = await fetch(`/api/resources/${resSummary.slug}/compare`);
      if (res.ok) {
        const full = await res.json();
        setSelected([...selected, full.resource]);
      }
    } finally {
      setSelectorOpen(false);
      setSearchQuery("");
    }
  };

  const removeResource = (id: string) => {
    setSelected(selected.filter((r) => r.id !== id));
  };

  const filteredOptions = availableResources.filter(
    (ar) =>
      !selected.some((s) => s.id === ar.id) &&
      (ar.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ar.category.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      {/* Top selector toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="text-xs text-slate-500">
          Comparing <strong className="text-slate-900 dark:text-white">{selected.length} of 3</strong> resources
        </div>

        {selected.length < 3 && (
          <div className="relative">
            <button
              onClick={() => setSelectorOpen(!selectorOpen)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Resource to Compare</span>
            </button>

            {selectorOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setSelectorOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-40 p-3 space-y-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search resources to add..."
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {filteredOptions.slice(0, 8).map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => addResource(opt)}
                        className="w-full text-left p-2 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between transition"
                      >
                        <span className="font-semibold text-slate-900 dark:text-white truncate">
                          {opt.title}
                        </span>
                        <span className="text-[10px] text-slate-400">{opt.category.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Comparison Matrix Table */}
      {selected.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              {/* Table Header: Logos & Names */}
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                  <th className="p-4 w-1/4 text-slate-400 uppercase tracking-wider text-[11px] font-bold">
                    Feature Criteria
                  </th>
                  {selected.map((res) => (
                    <th key={res.id} className="p-4 w-1/4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/resources/${res.slug}`}
                          className="font-bold text-sm text-slate-900 dark:text-white hover:text-emerald-500 transition"
                        >
                          {res.title}
                        </Link>
                        <button
                          onClick={() => removeResource(res.id)}
                          className="text-slate-400 hover:text-red-500 p-0.5"
                          title="Remove from comparison"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-emerald-500 hover:underline inline-flex items-center gap-1 mt-1"
                      >
                        Visit Website <ExternalLink className="w-3 h-3" />
                      </a>
                    </th>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <th key={i} className="p-4 w-1/4 text-center text-slate-400 font-normal">
                      <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                        Add resource to compare
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              {/* Rows */}
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {/* 1. Category */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Category</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      {res.category.name}
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 2. Pricing Tier */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Pricing Model</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      <PricingBadge pricing={res.pricing} />
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 3. Skill Level */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Skill Level</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      <SkillBadge level={res.skillLevel} />
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 4. Resource Type */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Resource Type</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4 font-mono text-[11px]">
                      {res.resourceType}
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 5. Open Source */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Open Source</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      {res.isOpenSource ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                          <Check className="w-3.5 h-3.5" /> Yes (Open Source)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Minus className="w-3.5 h-3.5" /> Proprietary / Free Tier
                        </span>
                      )}
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 6. No Sign-up Required */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">No Sign-up Required</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      {res.noSignupRequired ? (
                        <span className="text-emerald-500 font-semibold">Yes (Instant)</span>
                      ) : (
                        <span className="text-slate-400">Account required</span>
                      )}
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 7. Offline Available */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Offline Usable</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      {res.isOfflineAvailable ? "Yes" : "Online only"}
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 8. Certification Available */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Certification</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      {res.hasCertification ? (
                        <span className="text-emerald-500 font-semibold">Certificate Available</span>
                      ) : (
                        "—"
                      )}
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 9. Platform Compatibility */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Platforms</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      {res.platforms || "Web"}
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 10. Community Rating */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Community Rating</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      <div className="flex items-center gap-1 font-bold text-slate-900 dark:text-white">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{res.averageRating.toFixed(1)}</span>
                        <span className="text-slate-400 text-[10px]">({res.totalReviews} reviews)</span>
                      </div>
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>

                {/* 11. Verification Status */}
                <tr>
                  <td className="p-4 font-semibold text-slate-500">Verification</td>
                  {selected.map((res) => (
                    <td key={res.id} className="p-4">
                      <VerificationBadge status={res.verificationStatus} />
                    </td>
                  ))}
                  {Array.from({ length: 3 - selected.length }).map((_, i) => (
                    <td key={i} className="p-4" />
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-16 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
          No resources selected for comparison. Use the button above to add up to 3 resources.
        </div>
      )}
    </div>
  );
}
