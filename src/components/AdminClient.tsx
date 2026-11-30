"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Send,
  AlertTriangle,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Search,
  ExternalLink,
  Trash2,
  Edit,
  Eye,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Activity,
  Check,
  X,
  FileText,
} from "lucide-react";

interface AdminClientProps {
  stats: {
    totalResources: number;
    approvedResources: number;
    pendingSubmissions: number;
    rejectedSubmissions: number;
    totalUsers: number;
    totalReviews: number;
    openReports: number;
  };
  initialSubmissions: any[];
  initialResources: any[];
  initialReports: any[];
  initialUsers: any[];
  initialLogs: any[];
  currentUserId: string;
}

export function AdminClient({
  stats,
  initialSubmissions,
  initialResources,
  initialReports,
  initialUsers,
  initialLogs,
  currentUserId,
}: AdminClientProps) {
  const [activeTab, setActiveTab] = useState<
    "queue" | "resources" | "reports" | "users" | "logs"
  >("queue");

  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [resources, setResources] = useState(initialResources);
  const [reports, setReports] = useState(initialReports);
  const [users, setUsers] = useState(initialUsers);
  const [logs, setLogs] = useState(initialLogs);

  // Search in resources table
  const [resourceSearch, setResourceSearch] = useState("");

  // Submissions action state
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [rejectModalSub, setRejectModalSub] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Ping URL testing state
  const [pingResults, setPingResults] = useState<Record<string, { status: number; ok: boolean; time: number }>>({});
  const [pingingId, setPingingId] = useState<string | null>(null);

  const handlePingUrl = async (subId: string, url: string) => {
    setPingingId(subId);
    try {
      const start = Date.now();
      const res = await fetch("/api/health/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      const time = Date.now() - start;
      setPingResults((prev) => ({
        ...prev,
        [subId]: { status: data.status || 200, ok: data.accessible, time },
      }));
    } catch {
      setPingResults((prev) => ({
        ...prev,
        [subId]: { status: 500, ok: false, time: 0 },
      }));
    } finally {
      setPingingId(null);
    }
  };

  const handleApprove = async (sub: any) => {
    setActionLoadingId(sub.id);
    try {
      const res = await fetch(`/api/admin/submissions/${sub.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE" }),
      });
      if (res.ok) {
        setSubmissions((prev) => prev.filter((s) => s.id !== sub.id));
        // Refresh page or update stats
        window.location.reload();
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectModalSub) return;
    setActionLoadingId(rejectModalSub.id);
    try {
      const res = await fetch(`/api/admin/submissions/${rejectModalSub.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REJECT", rejectionReason: rejectReason.trim() }),
      });
      if (res.ok) {
        setSubmissions((prev) => prev.filter((s) => s.id !== rejectModalSub.id));
        setRejectModalSub(null);
        setRejectReason("");
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleResourceFeature = async (id: string, field: "isFeatured" | "isTrending") => {
    const target = resources.find((r) => r.id === id);
    if (!target) return;
    const newVal = !target[field];

    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: newVal } : r))
    );

    await fetch(`/api/admin/resources/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: newVal }),
    });
  };

  const handleChangeVerification = async (id: string, newStatus: string) => {
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, verificationStatus: newStatus } : r))
    );

    await fetch(`/api/admin/resources/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationStatus: newStatus }),
    });
  };

  const handleDeleteResource = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${title}"?`)) return;

    setResources((prev) => prev.filter((r) => r.id !== id));
    await fetch(`/api/admin/resources/${id}`, { method: "DELETE" });
  };

  const handleResolveReport = async (reportId: string, status: "RESOLVED" | "DISMISSED") => {
    setReports((prev) =>
      prev.map((rep) => (rep.id === reportId ? { ...rep, status } : rep))
    );

    await fetch(`/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const handleChangeRole = async (targetUserId: string, newRole: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, role: newRole } : u))
    );

    await fetch(`/api/admin/users/${targetUserId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    });
  };

  const handleToggleSuspend = async (targetUserId: string, currentSuspended: boolean) => {
    const nextState = !currentSuspended;
    setUsers((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, isSuspended: nextState } : u))
    );

    await fetch(`/api/admin/users/${targetUserId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isSuspended: nextState }),
    });
  };

  const filteredResources = resources.filter(
    (r) =>
      r.title.toLowerCase().includes(resourceSearch.toLowerCase()) ||
      r.category.name.toLowerCase().includes(resourceSearch.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Analytics KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-slate-400 font-medium block">Total Resources</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {stats.totalResources}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-emerald-500 font-medium block">Approved Active</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.approvedResources}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-amber-500 font-medium block">Pending Review</span>
          <span className="text-2xl font-black text-amber-500">
            {stats.pendingSubmissions}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-red-500 font-medium block">Open Reports</span>
          <span className="text-2xl font-black text-red-500">
            {stats.openReports}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-blue-500 font-medium block">Members</span>
          <span className="text-2xl font-black text-blue-500">
            {stats.totalUsers}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-purple-500 font-medium block">Reviews</span>
          <span className="text-2xl font-black text-purple-500">
            {stats.totalReviews}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] text-slate-400 font-medium block">Audit Logs</span>
          <span className="text-2xl font-black text-slate-700 dark:text-slate-300">
            {logs.length}
          </span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab("queue")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === "queue"
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Moderation Queue</span>
          {submissions.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-slate-950 font-black">
              {submissions.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("resources")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === "resources"
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Resource Directory ({resources.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("reports")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === "reports"
              ? "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Reports & Broken Links</span>
          {reports.filter((r) => r.status === "OPEN").length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-500 text-white font-bold">
              {reports.filter((r) => r.status === "OPEN").length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === "users"
              ? "bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Accounts ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("logs")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === "logs"
              ? "bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Moderation Audit Trail</span>
        </button>
      </div>

      {/* TAB 1: MODERATION QUEUE */}
      {activeTab === "queue" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Pending Community Submissions ({submissions.length})
            </h2>
            <span className="text-xs text-slate-400">
              Submissions require moderator verification before public indexing.
            </span>
          </div>

          {submissions.length > 0 ? (
            submissions.map((sub) => {
              const ping = pingResults[sub.id];
              return (
                <div
                  key={sub.id}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                          {sub.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          {sub.pricing}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {sub.resourceType}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          {sub.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>Submitted by @{sub.user.username}</span>
                        <span>•</span>
                        <a
                          href={sub.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                        >
                          {sub.url} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* URL Ping Assistant */}
                      <button
                        onClick={() => handlePingUrl(sub.id, sub.url)}
                        disabled={pingingId === sub.id}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-100 transition flex items-center gap-1"
                      >
                        <Activity className="w-3.5 h-3.5 text-blue-500" />
                        {pingingId === sub.id ? "Pinging..." : "Test HTTP"}
                      </button>

                      {/* Reject */}
                      <button
                        onClick={() => setRejectModalSub(sub)}
                        disabled={actionLoadingId === sub.id}
                        className="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-500/20 transition flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>

                      {/* Approve */}
                      <button
                        onClick={() => handleApprove(sub)}
                        disabled={actionLoadingId === sub.id}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {actionLoadingId === sub.id ? "Publishing..." : "Approve & Publish"}
                      </button>
                    </div>
                  </div>

                  {/* Automated Ping Test Result Badge if tested */}
                  {ping && (
                    <div
                      className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                        ping.ok
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                          : "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20"
                      }`}
                    >
                      {ping.ok ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      <span>
                        URL Check: HTTP {ping.status} {ping.ok ? "Accessible" : "Failed"} ({ping.time}ms)
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <strong className="text-slate-400 uppercase tracking-wider text-[10px]">
                        Short Description
                      </strong>
                      <p className="text-slate-700 dark:text-slate-300">{sub.shortDescription}</p>
                    </div>

                    <div className="space-y-1">
                      <strong className="text-slate-400 uppercase tracking-wider text-[10px]">
                        Why Community Needs This
                      </strong>
                      <p className="text-slate-700 dark:text-slate-300">{sub.whyUseThis}</p>
                    </div>
                  </div>

                  {sub.moderatorNotes && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 rounded-xl">
                      <strong>Moderator Note:</strong> {sub.moderatorNotes}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              All caught up! No pending submissions waiting for review.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RESOURCE DIRECTORY MANAGER */}
      {activeTab === "resources" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Approved Resource Directory ({resources.length})
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={resourceSearch}
                onChange={(e) => setResourceSearch(e.target.value)}
                placeholder="Search resources..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
                <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Resource</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Pricing</th>
                    <th className="px-4 py-3">Verification Badge</th>
                    <th className="px-4 py-3">Featured / Trending</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredResources.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3">
                        <Link
                          href={`/resources/${res.slug}`}
                          className="font-bold text-slate-900 dark:text-white hover:text-emerald-500 transition"
                        >
                          {res.title}
                        </Link>
                        <span className="block text-[11px] text-slate-400 font-mono truncate max-w-xs">
                          {res.url}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          {res.category.name}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          {res.pricing}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={res.verificationStatus}
                          onChange={(e) => handleChangeVerification(res.id, e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          <option value="VERIFIED">Verified (Manual)</option>
                          <option value="COMMUNITY_RECOMMENDED">Recommended</option>
                          <option value="RECENTLY_CHECKED">Recently Checked</option>
                          <option value="REPORTED_ISSUE">Reported Issue</option>
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleResourceFeature(res.id, "isFeatured")}
                            className={`px-2 py-1 rounded text-[10px] font-semibold transition ${
                              res.isFeatured
                                ? "bg-amber-500 text-slate-950 font-black"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                            }`}
                          >
                            ★ Featured
                          </button>
                          <button
                            onClick={() => handleToggleResourceFeature(res.id, "isTrending")}
                            className={`px-2 py-1 rounded text-[10px] font-semibold transition ${
                              res.isTrending
                                ? "bg-blue-500 text-white font-bold"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                            }`}
                          >
                            ▲ Trending
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/resources/${res.slug}`}
                            className="p-1 rounded text-slate-400 hover:text-emerald-500 transition"
                            title="View public page"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDeleteResource(res.id, res.title)}
                            className="p-1 rounded text-slate-400 hover:text-red-500 transition"
                            title="Delete resource"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REPORTS & BROKEN LINKS */}
      {activeTab === "reports" && (
        <div className="space-y-4">
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            User Reports & Broken Link Alerts ({reports.length})
          </h2>

          {reports.length > 0 ? (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-500/10 text-red-600 dark:text-red-400">
                      {rep.reason}
                    </span>
                    <strong className="text-sm text-slate-900 dark:text-white">
                      Resource: {rep.resource.title}
                    </strong>
                  </div>

                  <span
                    className={`text-[11px] font-bold uppercase ${
                      rep.status === "OPEN" ? "text-amber-500" : "text-emerald-500"
                    }`}
                  >
                    {rep.status}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {rep.details}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="text-slate-400 text-[11px]">
                    Submitted {new Date(rep.createdAt).toLocaleDateString()}
                  </span>

                  {rep.status === "OPEN" && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleResolveReport(rep.id, "DISMISSED")}
                        className="px-3 py-1 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => handleResolveReport(rep.id, "RESOLVED")}
                        className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              No open reports. All links and entries are verified.
            </div>
          )}
        </div>
      )}

      {/* TAB 4: USER ACCOUNTS & ROLES */}
      {activeTab === "users" && (
        <div className="space-y-4">
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            User Accounts & Permission Roles ({users.length})
          </h2>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
                <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                        <span className="text-[11px] text-slate-400 font-mono">@{u.username}</span>
                      </td>

                      <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">
                        {u.email}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleChangeRole(u.id, e.target.value)}
                          disabled={u.id === currentUserId}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-50"
                        >
                          <option value="USER">Member</option>
                          <option value="MODERATOR">Moderator</option>
                          <option value="ADMIN">Administrator</option>
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        {u.isSuspended ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/10 text-red-500">
                            Suspended
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
                            Active
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        {u.id !== currentUserId && (
                          <button
                            onClick={() => handleToggleSuspend(u.id, u.isSuspended)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                              u.isSuspended
                                ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                                : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
                            }`}
                          >
                            {u.isSuspended ? "Reactivate" : "Suspend"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MODERATION AUDIT TRAIL */}
      {activeTab === "logs" && (
        <div className="space-y-4">
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            Moderator Accountability Audit Trail ({logs.length})
          </h2>

          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      @{log.moderator.username}
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-purple-500/10 text-purple-600 dark:text-purple-400">
                      {log.action}
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">{log.details}</p>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {new Date(log.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModalSub && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Reject Submission: {rejectModalSub.name}
            </h3>
            <p className="text-xs text-slate-500">
              Please provide a clear reason so the contributor understands why it was rejected.
            </p>

            <textarea
              required
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Requires paid credit card on signup, URL is unreachable, or duplicate entry..."
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalSub(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                disabled={actionLoadingId !== null || !rejectReason.trim()}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
