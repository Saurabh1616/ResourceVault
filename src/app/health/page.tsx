import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Activity, ShieldCheck, CheckCircle2, AlertTriangle, RefreshCw, ExternalLink } from "lucide-react";
import { HealthRunButton } from "@/components/HealthRunButton";

export default async function HealthMonitorPage() {
  const session = await getSession();
  const isAdminOrMod = session?.role === "ADMIN" || session?.role === "MODERATOR";

  const [totalChecks, accessibleChecks, healthChecks, resourcesCount] = await Promise.all([
    db.resourceHealthCheck.count(),
    db.resourceHealthCheck.count({ where: { isAccessible: true } }),
    db.resourceHealthCheck.findMany({
      orderBy: { checkedAt: "desc" },
      take: 25,
      include: {
        resource: {
          select: { title: true, slug: true, url: true, category: { select: { name: true } } },
        },
      },
    }),
    db.resource.count({ where: { status: "APPROVED" } }),
  ]);

  const uptimePercentage =
    totalChecks > 0 ? ((accessibleChecks / totalChecks) * 100).toFixed(1) : "100.0";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
            <Activity className="w-3.5 h-3.5" />
            <span>Automated Reliability Daemon</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Resource Health & Link Monitor
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Real-time link availability, latency benchmarks, and SSRF-protected HTTP status monitoring.
          </p>
        </div>

        {isAdminOrMod && <HealthRunButton />}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-400 font-medium block">Directory Link Uptime</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
              {uptimePercentage}%
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Across {resourcesCount} monitored official endpoints
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-400 font-medium block">Total Automated Audits</span>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            {totalChecks}
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Historical health check pings recorded
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-400 font-medium block">Security Architecture</span>
          <div className="flex items-center gap-1.5 mt-1 text-slate-900 dark:text-white font-bold text-base">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <span>SSRF Guard Active</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Private IPs, localhost, and unsafe scheme redirects blocked
          </span>
        </div>
      </div>

      {/* Recent Health Checks Table */}
      <div className="space-y-4">
        <h2 className="font-bold text-base text-slate-900 dark:text-white">
          Recent Endpoint Health Audits
        </h2>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
              <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase tracking-wider text-[10px] text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Resource</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">HTTP Status</th>
                  <th className="px-4 py-3">Response Latency</th>
                  <th className="px-4 py-3 text-right">Audited Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {healthChecks.map((hc) => (
                  <tr key={hc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-4 py-3">
                      <Link
                        href={`/resources/${hc.resource.slug}`}
                        className="font-bold text-slate-900 dark:text-white hover:text-emerald-500 transition"
                      >
                        {hc.resource.title}
                      </Link>
                      <span className="block text-[11px] text-slate-400 font-mono truncate max-w-xs">
                        {hc.resource.url}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span className="text-slate-700 dark:text-slate-300">
                        {hc.resource.category.name}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      {hc.isAccessible ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          {hc.httpStatus || 200} OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-red-500/10 text-red-600 dark:text-red-400">
                          <AlertTriangle className="w-3 h-3" />
                          {hc.httpStatus || "ERR"} Unreachable
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 font-mono">
                      {hc.responseTimeMs ? `${hc.responseTimeMs} ms` : "—"}
                    </td>

                    <td className="px-4 py-3 text-right text-slate-400 font-mono text-[11px]">
                      {new Date(hc.checkedAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
