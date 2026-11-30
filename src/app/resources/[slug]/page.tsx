import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { VerificationBadge, PricingBadge, SkillBadge } from "@/components/Badge";
import { ResourceActions } from "@/components/ResourceActions";
import { ReviewSection } from "@/components/ReviewSection";
import { ResourceCard } from "@/components/ResourceCard";
import {
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  ArrowLeft,
  Globe,
  Tag as TagIcon,
  Laptop,
  GraduationCap,
  Info,
} from "lucide-react";

interface ResourceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ResourceDetailPage({ params }: ResourceDetailPageProps) {
  const { slug } = await params;
  const session = await getSession();

  const resource = await db.resource.findUnique({
    where: { slug },
    include: {
      category: true,
      subcategory: true,
      resourceTags: { include: { tag: true } },
      verificationRecords: {
        orderBy: { verificationDate: "desc" },
        take: 1,
        include: { verifiedBy: { select: { name: true, username: true } } },
      },
      healthChecks: {
        orderBy: { checkedAt: "desc" },
        take: 1,
      },
      reviews: {
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, username: true, avatarUrl: true },
          },
        },
      },
    },
  });

  if (!resource) {
    notFound();
  }

  // Check if current logged-in user has bookmarked this resource
  let isBookmarked = false;
  if (session) {
    const bm = await db.bookmark.findUnique({
      where: {
        userId_resourceId: {
          userId: session.id,
          resourceId: resource.id,
        },
      },
    });
    isBookmarked = Boolean(bm);
  }

  // Fetch 3 related resources in the same category
  const relatedResources = await db.resource.findMany({
    where: {
      categoryId: resource.categoryId,
      id: { not: resource.id },
      status: "APPROVED",
    },
    take: 3,
    orderBy: { viewsCount: "desc" },
    include: {
      category: { select: { name: true, slug: true, icon: true } },
      resourceTags: { include: { tag: true } },
    },
  });

  const latestVerification = resource.verificationRecords[0];
  const latestHealth = resource.healthChecks[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Explore Directory</span>
        </Link>
        <span>/</span>
        <Link
          href={`/explore?category=${resource.category.slug}`}
          className="hover:text-emerald-600 dark:hover:text-emerald-400 transition"
        >
          {resource.category.name}
        </Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-white font-medium truncate max-w-[200px]">
          {resource.title}
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
              {resource.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resource.logoUrl}
                  alt={resource.title}
                  className="w-10 h-10 object-contain"
                />
              ) : (
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {resource.title.charAt(0)}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {resource.title}
                </h1>
                <PricingBadge pricing={resource.pricing} />
                <VerificationBadge status={resource.verificationStatus} />
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                {resource.shortDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <ResourceActions
            resource={{
              id: resource.id,
              title: resource.title,
              slug: resource.slug,
              url: resource.url,
              bookmarkCount: resource.bookmarkCount,
            }}
            initialBookmarked={isBookmarked}
          />
        </div>
      </div>

      {/* Main Grid: Details + Verification Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Full Description, Features, Reviews */}
        <div className="lg:col-span-2 space-y-8">
          {/* Detailed Description */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              About {resource.title}
            </h2>
            <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {resource.description}
            </div>

            {/* Tags */}
            {resource.resourceTags && resource.resourceTags.length > 0 && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                  <TagIcon className="w-3.5 h-3.5" /> Associated Tags
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {resource.resourceTags.map(({ tag }) => (
                    <Link
                      key={tag.slug}
                      href={`/explore?tag=${tag.slug}`}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ratings & Community Reviews */}
          <ReviewSection
            resourceId={resource.id}
            averageRating={resource.averageRating}
            totalReviews={resource.totalReviews}
            reviews={resource.reviews as any}
          />
        </div>

        {/* Right Column: Key Attributes & Trust/Verification Panel */}
        <div className="space-y-6">
          {/* Attributes Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-xs">
              Resource Overview
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Category</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {resource.category.name}
                </span>
              </div>

              {resource.subcategory && (
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400">Subcategory</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {resource.subcategory.name}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Pricing Model</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {resource.pricing === "FREE"
                    ? "100% Free Forever"
                    : resource.pricing === "FREEMIUM"
                    ? "Freemium (Free tier available)"
                    : resource.pricing}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Target Skill Level</span>
                <SkillBadge level={resource.skillLevel} />
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Open Source</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {resource.isOpenSource ? "Yes (Public repo)" : "No (Proprietary / Closed)"}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Sign-up Required</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {resource.noSignupRequired ? "No (Instant access)" : "Yes (Account creation)"}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Platforms</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right">
                  {resource.platforms || "Web browser"}
                </span>
              </div>

              {resource.hasCertification && (
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400">Certification</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Certificate Available
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Verification & Trust Record (Core Differentiator) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Verification Audit</span>
            </div>

            {latestVerification ? (
              <div className="space-y-3 text-xs">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {latestVerification.notes}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Audit Method:</span>
                    <strong className="text-slate-700 dark:text-slate-300 font-mono">
                      {latestVerification.method}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Vetted by:</span>
                    <strong className="text-slate-700 dark:text-slate-300">
                      @{latestVerification.verifiedBy.username}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Last Verified:</span>
                    <strong className="text-slate-700 dark:text-slate-300">
                      {new Date(latestVerification.verificationDate).toLocaleDateString()}
                    </strong>
                  </div>
                  {latestHealth && (
                    <div className="flex items-center justify-between">
                      <span>HTTP Status:</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {latestHealth.httpStatus} OK ({latestHealth.responseTimeMs}ms)
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Pending full manual audit. Community feedback active.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related Resources Carousel/Grid */}
      {relatedResources.length > 0 && (
        <div className="space-y-6 pt-8 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              More Free {resource.category.name}
            </h3>
            <Link
              href={`/explore?category=${resource.category.slug}`}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              View all in category →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedResources.map((rel) => (
              <ResourceCard key={rel.id} resource={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
