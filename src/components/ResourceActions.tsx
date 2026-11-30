"use client";

import React, { useState, useEffect } from "react";
import {
  ExternalLink,
  Bookmark,
  FolderHeart,
  Share2,
  AlertTriangle,
  Check,
  X,
  Plus,
  ShieldAlert,
  Edit3,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface ResourceActionsProps {
  resource: {
    id: string;
    title: string;
    slug: string;
    url: string;
    bookmarkCount: number;
  };
  initialBookmarked?: boolean;
}

export function ResourceActions({ resource, initialBookmarked = false }: ResourceActionsProps) {
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [bookmarkCount, setBookmarkCount] = useState(resource.bookmarkCount);
  const [copied, setCopied] = useState(false);

  // Modals state
  const [showExitModal, setShowExitModal] = useState(false);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Collections state
  const [collections, setCollections] = useState<any[]>([]);
  const [loadingCollections, setLoadingCollections] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [isCreatingCollection, setIsCreatingCollection] = useState(false);

  // Report state
  const [reportReason, setReportReason] = useState("BROKEN_LINK");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const toggleBookmark = async () => {
    if (!user) {
      window.location.href = `/login?redirect=/resources/${resource.slug}`;
      return;
    }

    const nextState = !bookmarked;
    setBookmarked(nextState);
    setBookmarkCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));

    try {
      await fetch(`/api/resources/${resource.id}/bookmark`, { method: "POST" });
    } catch {
      setBookmarked(!nextState);
      setBookmarkCount((prev) => (!nextState ? prev + 1 : Math.max(0, prev - 1)));
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Fetch collections when collection modal opens
  const openCollectionModal = async () => {
    if (!user) {
      window.location.href = `/login?redirect=/resources/${resource.slug}`;
      return;
    }
    setShowCollectionModal(true);
    setLoadingCollections(true);
    try {
      const res = await fetch(`/api/collections?resourceId=${resource.id}`);
      if (res.ok) {
        const data = await res.json();
        setCollections(data.collections || []);
      }
    } finally {
      setLoadingCollections(false);
    }
  };

  const toggleResourceInCollection = async (collectionId: string, currentlyIn: boolean) => {
    try {
      if (currentlyIn) {
        await fetch(`/api/collections/${collectionId}/resources`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resourceId: resource.id }),
        });
      } else {
        await fetch(`/api/collections/${collectionId}/resources`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resourceId: resource.id }),
        });
      }
      setCollections((prev) =>
        prev.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                containsResource: !currentlyIn,
                count: currentlyIn ? c.count - 1 : c.count + 1,
              }
            : c
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    setIsCreatingCollection(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCollectionName.trim(), isPublic: true }),
      });
      if (res.ok) {
        const data = await res.json();
        // Add to collections list and immediately associate this resource
        await fetch(`/api/collections/${data.collection.id}/resources`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resourceId: resource.id }),
        });
        setCollections([
          {
            ...data.collection,
            count: 1,
            containsResource: true,
          },
          ...collections,
        ]);
        setNewCollectionName("");
      }
    } finally {
      setIsCreatingCollection(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDetails.trim()) return;
    setReportSubmitting(true);
    try {
      const res = await fetch(`/api/resources/${resource.id}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reportReason, details: reportDetails.trim() }),
      });
      if (res.ok) {
        setReportSuccess(true);
        setTimeout(() => {
          setShowReportModal(false);
          setReportSuccess(false);
          setReportDetails("");
        }, 1800);
      }
    } finally {
      setReportSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        {/* 1. Visit Official Website (triggers departure disclaimer) */}
        <button
          onClick={() => setShowExitModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition shadow-sm shadow-emerald-600/20"
        >
          <span>Visit Official Website</span>
          <ExternalLink className="w-4 h-4" />
        </button>

        {/* 2. Bookmark Button */}
        <button
          onClick={toggleBookmark}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition ${
            bookmarked
              ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${bookmarked ? "fill-current" : ""}`} />
          <span>{bookmarked ? "Saved" : "Save"}</span>
          <span className="text-xs text-slate-400 font-normal">({bookmarkCount})</span>
        </button>

        {/* 3. Add to Collection */}
        <button
          onClick={openCollectionModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition"
        >
          <FolderHeart className="w-4 h-4 text-emerald-500" />
          <span>Add to Collection</span>
        </button>

        {/* 4. Share */}
        <button
          onClick={handleShare}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          title="Copy link to clipboard"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
        </button>

        {/* 5. Report */}
        <button
          onClick={() => setShowReportModal(true)}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition"
          title="Report broken link or issue"
        >
          <AlertTriangle className="w-4 h-4" />
        </button>
      </div>

      {/* External Leaving Notice Modal (Requirement: "Display a notice informing users that they are leaving ResourceVault") */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-base">
                <ShieldAlert className="w-5 h-5" />
                Leaving ResourceVault
              </div>
              <button onClick={() => setShowExitModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              You are about to navigate to the official website of <strong>{resource.title}</strong>:
            </p>

            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-mono text-emerald-600 dark:text-emerald-400 break-all border border-slate-200 dark:border-slate-700">
              {resource.url}
            </div>

            <p className="text-[11px] text-slate-500">
              External resource links always open in a new tab. ResourceVault is independent and not affiliated with external third-party hosts.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowExitModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setShowExitModal(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
              >
                <span>Continue to Official Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Save to Custom Collection Modal */}
      {showCollectionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <FolderHeart className="w-5 h-5 text-emerald-500" />
                Save to Custom Collection
              </h3>
              <button onClick={() => setShowCollectionModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Organize this resource into your public or private curated toolkits.
            </p>

            {/* List user collections */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {loadingCollections ? (
                <div className="text-center py-6 text-xs text-slate-400">Loading your collections...</div>
              ) : collections.length > 0 ? (
                collections.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => toggleResourceInCollection(col.id, col.containsResource)}
                    className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition text-left"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{col.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {col.count} items • {col.isPublic ? "Public" : "Private"}
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                        col.containsResource
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      {col.containsResource && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-center py-4 text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                  You haven&apos;t created any collections yet. Create your first one below!
                </div>
              )}
            </div>

            {/* Create new collection inline */}
            <form onSubmit={handleCreateCollection} className="pt-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="New collection name..."
                className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={isCreatingCollection || !newCollectionName.trim()}
                className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 disabled:opacity-50 transition"
              >
                Create & Add
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Report Broken Link / Inaccuracy Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Report an Issue
              </h3>
              <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {reportSuccess ? (
              <div className="p-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                Thank you! Your report has been submitted to the moderation queue.
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    What is the issue?
                  </label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="BROKEN_LINK">Link is broken or down (HTTP error / 404)</option>
                    <option value="PAID_NOT_FREE">Resource now charges money / no free tier</option>
                    <option value="MISLEADING_INFO">Submitted description is inaccurate or misleading</option>
                    <option value="ABUSIVE_CONTENT">Inappropriate or spam resource</option>
                    <option value="OTHER">Other issue</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Details / Additional Notes
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide specific notes (e.g. docs link redirected, pricing changed to $20/mo, etc.)..."
                    className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reportSubmitting || !reportDetails.trim()}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition shadow-sm disabled:opacity-50"
                  >
                    {reportSubmitting ? "Submitting..." : "Submit Report"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
