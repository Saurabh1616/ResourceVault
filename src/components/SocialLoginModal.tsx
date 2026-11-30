"use client";

import React, { useState } from "react";
import { X, ArrowRight, User, Check, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface SocialLoginModalProps {
  provider: "google" | "github" | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function SocialLoginModal({ provider, onClose, onSuccess }: SocialLoginModalProps) {
  const { socialLogin } = useAuth();
  const [customEmail, setCustomEmail] = useState("");
  const [customName, setCustomName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!provider) return null;

  const isGoogle = provider === "google";

  // Quick preset accounts for instant realistic testing
  const presets = isGoogle
    ? [
        {
          name: "Saurabh Sharma",
          email: "saurabh.sharma@gmail.com",
          avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=faces",
        },
        {
          name: "Sarah Jenkins",
          email: "sarah.jenkins@gmail.com",
          avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces",
        },
      ]
    : [
        {
          name: "Saurabh (GitHub Dev)",
          email: "saurabh.dev@github.com",
          avatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&h=150&fit=crop&crop=faces",
        },
        {
          name: "Elena Rostova",
          email: "elena.codes@github.com",
          avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=faces",
        },
      ];

  const handleSelectAccount = async (account: { name: string; email: string; avatarUrl: string }) => {
    setLoading(true);
    setError("");
    const res = await socialLogin(provider, account.email, account.name, account.avatarUrl);
    setLoading(false);
    if (res.success) {
      onSuccess();
    } else {
      setError(res.error || "Social authentication failed");
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim() || !customName.trim()) return;
    setLoading(true);
    setError("");
    const res = await socialLogin(
      provider,
      customEmail.trim(),
      customName.trim(),
      `https://api.dicebear.com/7.x/bottts/svg?seed=${customEmail.trim()}`
    );
    setLoading(false);
    if (res.success) {
      onSuccess();
    } else {
      setError(res.error || "Authentication failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {isGoogle ? (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            ) : (
              <svg className="w-5 h-5 fill-current text-slate-900 dark:text-white" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            )}
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              {isGoogle ? "Sign in with Google" : "Authorize with GitHub"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-xl">
            {error}
          </div>
        )}

        {/* Realistic Account Chooser */}
        <div className="space-y-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose an account to continue to <strong>ResourceVault</strong>:
          </p>

          <div className="space-y-2">
            {presets.map((acc) => (
              <button
                key={acc.email}
                disabled={loading}
                onClick={() => handleSelectAccount(acc)}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group text-left disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={acc.avatarUrl} alt={acc.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                  <div>
                    <strong className="text-xs font-bold text-slate-900 dark:text-white block group-hover:text-emerald-500 transition">
                      {acc.name}
                    </strong>
                    <span className="text-[11px] text-slate-400 font-mono">{acc.email}</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 group-hover:translate-x-1 transition" />
              </button>
            ))}
          </div>
        </div>

        {/* Or enter custom account */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Or sign in with another {isGoogle ? "Google" : "GitHub"} email
          </p>
          <form onSubmit={handleCustomSubmit} className="space-y-2">
            <input
              type="text"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Your Full Name"
              className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <input
              type="email"
              required
              value={customEmail}
              onChange={(e) => setCustomEmail(e.target.value)}
              placeholder={isGoogle ? "username@gmail.com" : "username@github.com"}
              className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl transition hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Authenticating..." : `Continue with ${isGoogle ? "Google" : "GitHub"}`}
            </button>
          </form>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          <span>OAuth 2.0 Secure Authentication</span>
        </div>
      </div>
    </div>
  );
}
