"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Star,
  Bookmark,
  ExternalLink,
  Check,
  Share2,
  Sparkles,
  Layers,
} from "lucide-react";
import { VerificationBadge, PricingBadge, SkillBadge } from "./Badge";
import { useAuth } from "@/context/AuthContext";

export interface ResourceCardData {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  url: string;
  logoUrl?: string | null;
  pricing: string;
  skillLevel: string;
  resourceType: string;
  verificationStatus: string;
  averageRating: number;
  totalReviews: number;
  bookmarkCount: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  category?: {
    name: string;
    slug: string;
    icon?: string | null;
  } | null;
  resourceTags?: Array<{
    tag: {
      name: string;
      slug: string;
    };
  }>;
}

interface ResourceCardProps {
  resource: ResourceCardData;
  isBookmarkedInitial?: boolean;
}

export function ResourceCard({ resource, isBookmarkedInitial = false }: ResourceCardProps) {
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(isBookmarkedInitial);
  const [bookmarkCount, setBookmarkCount] = useState(resource.bookmarkCount);
  const [copied, setCopied] = useState(false);

  const toggleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      window.location.href = "/login?redirect=/explore";
      return;
    }

    const nextState = !bookmarked;
    setBookmarked(nextState);
    setBookmarkCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));

    try {
      await fetch(`/api/resources/${resource.id}/bookmark`, {
        method: "POST",
      });
    } catch {
      // Revert if error
      setBookmarked(!nextState);
      setBookmarkCount((prev) => (!nextState ? prev + 1 : Math.max(0, prev - 1)));
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/resources/${resource.slug}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-lg transition-all duration-200">
      <div>
        {/* Top Header: Logo, Title, Verification, Save */}
        <div className="flex items-start justify-between gap-3">
          <Link href={`/resources/${resource.slug}`} className="flex items-center gap-3 group-hover:opacity-95">
            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0">
              {resource.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resource.logoUrl}
                  alt={resource.title}
                  className="w-7 h-7 object-contain"
                  onError={(e) => {
                    // Fallback to title initial if image fails
                    (e.currentTarget as HTMLElement).style.display = "none";
                  }}
                />
              ) : (
                <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {resource.title.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-semibold text-slate-900 dark:text-white text-base group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition leading-snug">
                  {resource.title}
                </h3>
                {resource.isFeatured && (
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    Featured
                  </span>
                )}
              </div>
              {resource.category && (
                <span className="text-xs text-slate-500 dark:text-slate-400 hover:underline">
                  {resource.category.name}
                </span>
              )}
            </div>
          </Link>

          {/* Bookmark & Share Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleShare}
              title="Copy share link"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
            </button>
            <button
              onClick={toggleBookmark}
              title={bookmarked ? "Saved to bookmarks" : "Save resource"}
              className={`p-1.5 rounded-lg transition ${
                bookmarked
                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>

        {/* Short Description */}
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {resource.shortDescription}
        </p>

        {/* Tags */}
        {resource.resourceTags && resource.resourceTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {resource.resourceTags.slice(0, 3).map(({ tag }) => (
              <span
                key={tag.slug}
                className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer: Badges, Rating, External Link */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <PricingBadge pricing={resource.pricing} />
          <VerificationBadge status={resource.verificationStatus} />
        </div>

        <div className="flex items-center gap-3">
          {/* Community Rating */}
          <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{resource.averageRating > 0 ? resource.averageRating.toFixed(1) : "New"}</span>
            <span className="text-[10px] text-slate-400">({resource.totalReviews})</span>
          </div>

          {/* External visit */}
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            title="Visit official website (opens in new tab)"
            className="p-1 rounded text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
