import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { ResourceCard } from "@/components/ResourceCard";
import { ExploreFilters } from "@/components/ExploreFilters";
import { Search, Compass, ChevronLeft, ChevronRight, Inbox } from "lucide-react";

interface SearchParamsProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    subcategory?: string;
    pricing?: string;
    type?: string;
    skill?: string;
    verification?: string;
    open_source?: string;
    no_signup?: string;
    offline?: string;
    certified?: string;
    editors_pick?: string;
    tag?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ExplorePage(props: SearchParamsProps) {
  const searchParams = await props.searchParams;

  const query = searchParams.q?.trim();
  const categorySlug = searchParams.category;
  const subcategorySlug = searchParams.subcategory;
  const pricing = searchParams.pricing;
  const resourceType = searchParams.type;
  const skillLevel = searchParams.skill;
  const verification = searchParams.verification;
  const openSource = searchParams.open_source === "true";
  const noSignup = searchParams.no_signup === "true";
  const offline = searchParams.offline === "true";
  const certified = searchParams.certified === "true";
  const editorsPick = searchParams.editors_pick === "true";
  const tagParam = searchParams.tag;
  const sort = searchParams.sort || "most-popular";

  const page = parseInt(searchParams.page || "1", 10) || 1;
  const pageSize = 12;
  const skip = (page - 1) * pageSize;

  // Build Prisma where filter
  const where: any = {
    status: "APPROVED",
  };

  if (query) {
    where.OR = [
      { title: { contains: query } },
      { shortDescription: { contains: query } },
      { description: { contains: query } },
      {
        resourceTags: {
          some: {
            tag: {
              name: { contains: query },
            },
          },
        },
      },
    ];
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (subcategorySlug) {
    where.subcategory = { slug: subcategorySlug };
  }

  if (pricing) {
    where.pricing = pricing;
  }

  if (resourceType) {
    where.resourceType = resourceType;
  }

  if (skillLevel) {
    where.skillLevel = skillLevel;
  }

  if (verification) {
    where.verificationStatus = verification;
  }

  if (openSource) {
    where.isOpenSource = true;
  }

  if (noSignup) {
    where.noSignupRequired = true;
  }

  if (offline) {
    where.isOfflineAvailable = true;
  }

  if (certified) {
    where.hasCertification = true;
  }

  if (editorsPick) {
    where.isEditorsPick = true;
  }

  if (tagParam) {
    where.resourceTags = {
      some: {
        tag: {
          OR: [{ slug: tagParam.toLowerCase() }, { name: { contains: tagParam } }],
        },
      },
    };
  }

  // Determine Order By
  let orderBy: any = [{ isFeatured: "desc" }, { viewsCount: "desc" }];
  if (sort === "highest-rated") {
    orderBy = [{ averageRating: "desc" }, { totalReviews: "desc" }];
  } else if (sort === "recently-added") {
    orderBy = [{ createdAt: "desc" }];
  } else if (sort === "most-saved") {
    orderBy = [{ bookmarkCount: "desc" }];
  } else if (sort === "editors-pick") {
    orderBy = [{ isEditorsPick: "desc" }, { averageRating: "desc" }];
  }

  // Execute database query with pagination & total count
  const [resources, totalCount, allCategories] = await Promise.all([
    db.resource.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
      include: {
        category: { select: { name: true, slug: true, icon: true } },
        resourceTags: { include: { tag: true } },
      },
    }),
    db.resource.count({ where }),
    db.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: { resources: { where: { status: "APPROVED" } } },
        },
      },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / pageSize);

  // Helper to create pagination URLs
  const createPageUrl = (targetPage: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (categorySlug) params.set("category", categorySlug);
    if (subcategorySlug) params.set("subcategory", subcategorySlug);
    if (pricing) params.set("pricing", pricing);
    if (resourceType) params.set("type", resourceType);
    if (skillLevel) params.set("skill", skillLevel);
    if (verification) params.set("verification", verification);
    if (openSource) params.set("open_source", "true");
    if (noSignup) params.set("no_signup", "true");
    if (offline) params.set("offline", "true");
    if (certified) params.set("certified", "true");
    if (editorsPick) params.set("editors_pick", "true");
    if (tagParam) params.set("tag", tagParam);
    if (sort) params.set("sort", sort);
    params.set("page", targetPage.toString());
    return `/explore?${params.toString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Title header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
          <Compass className="w-3.5 h-3.5" />
          <span>Curated Free Vault</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Explore Free Digital Resources
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Search, filter, and discover {totalCount} verified developer tools, courses, APIs, and assets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Column: Filters */}
        <div className="lg:col-span-1">
          <React.Suspense fallback={<div className="p-4 text-xs text-slate-400">Loading filters...</div>}>
            <ExploreFilters categories={allCategories} totalResults={totalCount} />
          </React.Suspense>
        </div>

        {/* Right Column: Search Results Grid & Pagination */}
        <div className="lg:col-span-3">
          {resources.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
                <span>
                  Showing <strong className="text-slate-900 dark:text-white">{skip + 1}</strong> -{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {Math.min(skip + pageSize, totalCount)}
                  </strong>{" "}
                  of <strong className="text-slate-900 dark:text-white">{totalCount}</strong> resources
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {resources.map((res) => (
                  <ResourceCard key={res.id} resource={res} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  {page > 1 ? (
                    <Link
                      href={createPageUrl(page - 1)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <ChevronLeft className="w-4 h-4" /> Previous
                    </Link>
                  ) : (
                    <div />
                  )}

                  <div className="text-xs font-medium text-slate-500">
                    Page {page} of {totalPages}
                  </div>

                  {page < totalPages ? (
                    <Link
                      href={createPageUrl(page + 1)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <div />
                  )}
                </div>
              )}
            </>
          ) : (
            /* Empty State */
            <div className="text-center py-20 px-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400 mb-4">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No matching resources found
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 max-w-sm mx-auto">
                We couldn&apos;t find any resources matching your search criteria. Try removing some filters or searching for something broader.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <Link
                  href="/explore"
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
                >
                  Reset All Filters
                </Link>
                <Link
                  href="/submit"
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Submit a Missing Resource
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
