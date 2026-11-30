import React from "react";
import { redirect } from "next/navigation";
import { requireAdminOrMod } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminClient } from "@/components/AdminClient";
import { Shield } from "lucide-react";

export default async function AdminPage() {
  const user = await requireAdminOrMod();
  if (!user) {
    redirect("/login?redirect=/admin");
  }

  // Load all required data
  const [
    totalResources,
    approvedResources,
    pendingSubmissions,
    rejectedSubmissions,
    totalUsers,
    totalReviews,
    openReports,
    submissions,
    resources,
    reports,
    users,
    logs,
  ] = await Promise.all([
    db.resource.count(),
    db.resource.count({ where: { status: "APPROVED" } }),
    db.submission.count({ where: { status: "PENDING" } }),
    db.submission.count({ where: { status: "REJECTED" } }),
    db.profile.count(),
    db.review.count(),
    db.report.count({ where: { status: "OPEN" } }),
    db.submission.findMany({
      where: { status: { in: ["PENDING", "UNDER_REVIEW"] } },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, username: true } },
      },
    }),
    db.resource.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
      },
    }),
    db.report.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        resource: { select: { title: true, slug: true } },
        user: { select: { name: true, username: true } },
      },
    }),
    db.profile.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isSuspended: true,
        createdAt: true,
      },
    }),
    db.moderationLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        moderator: { select: { name: true, username: true } },
      },
    }),
  ]);

  const stats = {
    totalResources,
    approvedResources,
    pendingSubmissions,
    rejectedSubmissions,
    totalUsers,
    totalReviews,
    openReports,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
          <Shield className="w-3.5 h-3.5" />
          <span>Restricted Admin & Moderation Access ({user.role})</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Admin Control & Moderation Suite
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Welcome back, {user.name}. Audit community submissions, enforce honest pricing tiers, and monitor link health.
        </p>
      </div>

      <AdminClient
        stats={stats}
        initialSubmissions={submissions}
        initialResources={resources}
        initialReports={reports}
        initialUsers={users}
        initialLogs={logs}
        currentUserId={user.id}
      />
    </div>
  );
}
