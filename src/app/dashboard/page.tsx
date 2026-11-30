import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardClient } from "@/components/DashboardClient";
import { UserCheck } from "lucide-react";

interface DashboardPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function DashboardPage(props: DashboardPageProps) {
  const searchParams = await props.searchParams;
  const session = await getSession();

  if (!session) {
    redirect("/login?redirect=/dashboard");
  }

  const [userProfile, bookmarks, collections, submissions, reviews, notifications] =
    await Promise.all([
      db.profile.findUnique({
        where: { id: session.id },
      }),
      db.bookmark.findMany({
        where: { userId: session.id },
        orderBy: { createdAt: "desc" },
        include: {
          resource: {
            include: {
              category: { select: { name: true, slug: true, icon: true } },
              resourceTags: { include: { tag: true } },
            },
          },
        },
      }),
      db.collection.findMany({
        where: { userId: session.id },
        orderBy: { updatedAt: "desc" },
        include: {
          _count: { select: { resources: true } },
        },
      }),
      db.submission.findMany({
        where: { userId: session.id },
        orderBy: { createdAt: "desc" },
        include: {
          resource: { select: { id: true, slug: true, title: true } },
        },
      }),
      db.review.findMany({
        where: { userId: session.id },
        orderBy: { createdAt: "desc" },
        include: {
          resource: { select: { id: true, title: true, slug: true } },
        },
      }),
      db.notification.findMany({
        where: { userId: session.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

  if (!userProfile) {
    redirect("/login");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
          <UserCheck className="w-3.5 h-3.5" />
          <span>User Command Center</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          My Account Dashboard
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Manage your bookmarks, custom toolkits, submitted resources, and reviews.
        </p>
      </div>

      <DashboardClient
        initialTab={searchParams.tab || "overview"}
        user={userProfile}
        bookmarks={bookmarks}
        collections={collections}
        submissions={submissions}
        reviews={reviews}
        notifications={notifications}
      />
    </div>
  );
}
