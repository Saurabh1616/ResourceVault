"use client";

import React, { useState } from "react";
import { RefreshCw, Check } from "lucide-react";

export function HealthRunButton() {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleRun = async () => {
    setRunning(true);
    setMessage(null);
    try {
      const res = await fetch("/api/health/run-check", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Audited ${data.count} resources successfully!`);
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      }
    } catch {
      setMessage("Failed to run health audit");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {message && <span className="text-xs text-emerald-500 font-semibold">{message}</span>}
      <button
        onClick={handleRun}
        disabled={running}
        className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${running ? "animate-spin" : ""}`} />
        <span>{running ? "Auditing Endpoints..." : "Run Health Audit Now"}</span>
      </button>
    </div>
  );
}
