import React from "react";
import { ShieldCheck, CheckCircle, Clock, AlertTriangle } from "lucide-react";

export function VerificationBadge({ status }: { status?: string | null }) {
  switch (status) {
    case "VERIFIED":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          Verified
        </span>
      );
    case "COMMUNITY_RECOMMENDED":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
          <CheckCircle className="w-3.5 h-3.5" />
          Recommended
        </span>
      );
    case "RECENTLY_CHECKED":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
          <Clock className="w-3.5 h-3.5" />
          Recently Checked
        </span>
      );
    case "REPORTED_ISSUE":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
          <AlertTriangle className="w-3.5 h-3.5" />
          Reported Issue
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20">
          <Clock className="w-3.5 h-3.5" />
          Pending Review
        </span>
      );
  }
}

export function PricingBadge({ pricing }: { pricing?: string | null }) {
  switch (pricing) {
    case "FREE":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
          100% Free
        </span>
      );
    case "FREEMIUM":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300">
          Freemium
        </span>
      );
    case "FREE_TRIAL":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300">
          Free Trial
        </span>
      );
    case "PAID":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-500/15 text-slate-700 dark:text-slate-300">
          Paid
        </span>
      );
    default:
      return null;
  }
}

export function SkillBadge({ level }: { level?: string | null }) {
  switch (level) {
    case "BEGINNER":
      return <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Beginner</span>;
    case "INTERMEDIATE":
      return <span className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">Intermediate</span>;
    case "ADVANCED":
      return <span className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">Advanced</span>;
    default:
      return <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">All Levels</span>;
  }
}
