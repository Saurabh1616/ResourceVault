"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  FolderHeart,
  Send,
  Star,
  User,
  Bell,
  Settings,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Share2,
  Globe,
  Link as LinkIcon,
} from "lucide-react";
import { ResourceCard } from "@/components/ResourceCard";

interface DashboardClientProps {
  initialTab?: string;
  user: any;
  bookmarks: any[];
  collections: any[];
  submissions: any[];
  reviews: any[];
  notifications: any[];
}

export function DashboardClient({
  initialTab = "overview",
  user,
  bookmarks: initialBookmarks,
  collections: initialCollections,
  submissions: initialSubmissions,
  reviews: initialReviews,
  notifications: initialNotifications,
}: DashboardClientProps) {
  const [tab, setTab] = useState(initialTab);
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [collections, setCollections] = useState(initialCollections);
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [reviews, setReviews] = useState(initialReviews);
  const [notifications, setNotifications] = useState(initialNotifications);

  // Profile edit state
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || "");
  const [githubUrl, setGithubUrl] = useState(user.githubUrl || "");
  const [twitterUrl, setTwitterUrl] = useState(user.twitterUrl || "");
  const [websiteUrl, setWebsiteUrl] = useState(user.websiteUrl || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // New collection state
  const [isCreatingCollection, setIsCreatingCollection] = useState(false);
  const [colName, setColName] = useState("");
  const [colDesc, setColDesc] = useState("");
  const [colPublic, setColPublic] = useState(true);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, githubUrl, twitterUrl, websiteUrl }),
      });
      if (res.ok) {
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 2000);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: colName.trim(), description: colDesc.trim(), isPublic: colPublic }),
      });
      if (res.ok) {
        const data = await res.json();
        setCollections([{ ...data.collection, _count: { resources: 0 } }, ...collections]);
        setIsCreatingCollection(false);
        setColName("");
        setColDesc("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCollection = async (colId: string) => {
    if (!confirm("Are you sure you want to delete this collection?")) return;
    try {
      const res = await fetch(`/api/collections/${colId}`, { method: "DELETE" });
      if (res.ok) {
        setCollections((prev) => prev.filter((c) => c.id !== colId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Overview KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          onClick={() => setTab("bookmarks")}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-emerald-500 transition"
        >
          <span className="text-[11px] text-slate-400 font-medium block">Saved Bookmarks</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {bookmarks.length}
          </span>
        </button>

        <button
          onClick={() => setTab("collections")}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-emerald-500 transition"
        >
          <span className="text-[11px] text-slate-400 font-medium block">My Collections</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {collections.length}
          </span>
        </button>

        <button
          onClick={() => setTab("submissions")}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-emerald-500 transition"
        >
          <span className="text-[11px] text-slate-400 font-medium block">Submitted Tools</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {submissions.length}
          </span>
        </button>

        <button
          onClick={() => setTab("reviews")}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-emerald-500 transition"
        >
          <span className="text-[11px] text-slate-400 font-medium block">Reviews Written</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {reviews.length}
          </span>
        </button>

        <button
          onClick={() => setTab("notifications")}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-emerald-500 transition"
        >
          <span className="text-[11px] text-slate-400 font-medium block">Notifications</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {notifications.length}
          </span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto">
        {[
          { id: "overview", label: "Profile & Settings", icon: User },
          { id: "bookmarks", label: `My Bookmarks (${bookmarks.length})`, icon: Bookmark },
          { id: "collections", label: `My Collections (${collections.length})`, icon: FolderHeart },
          { id: "submissions", label: `My Submissions (${submissions.length})`, icon: Send },
          { id: "reviews", label: `My Reviews (${reviews.length})`, icon: Star },
          { id: "notifications", label: `Notifications (${notifications.length})`, icon: Bell },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                active
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & PROFILE SETTINGS */}
      {tab === "overview" && (
        <div className="max-w-2xl bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xl overflow-hidden border border-emerald-500/20">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0)
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
              <p className="text-xs text-slate-400 font-mono">@{user.username} • {user.email}</p>
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mt-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                {user.role}
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Bio / Headline
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Briefly tell the community about yourself..."
                className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  GitHub Profile
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Twitter Profile
                </label>
                <input
                  type="url"
                  value={twitterUrl}
                  onChange={(e) => setTwitterUrl(e.target.value)}
                  placeholder="https://twitter.com/..."
                  className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Personal Site
                </label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {profileSaved && (
                <span className="text-xs text-emerald-500 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Changes saved!
                </span>
              )}
              <div />
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm disabled:opacity-50"
              >
                {savingProfile ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: MY BOOKMARKS */}
      {tab === "bookmarks" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              My Saved Bookmarks ({bookmarks.length})
            </h2>
            <Link href="/explore" className="text-xs text-emerald-500 hover:underline">
              Browse more resources →
            </Link>
          </div>

          {bookmarks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bookmarks.map((bm) => (
                <ResourceCard key={bm.id} resource={bm.resource} isBookmarkedInitial={true} />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              You haven&apos;t saved any bookmarks yet. Click the bookmark icon on any card to save it here!
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY COLLECTIONS */}
      {tab === "collections" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              My Collections ({collections.length})
            </h2>
            <button
              onClick={() => setIsCreatingCollection(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" /> New Collection
            </button>
          </div>

          {/* New Collection Dialog */}
          {isCreatingCollection && (
            <form
              onSubmit={handleCreateCollection}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 animate-in fade-in"
            >
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Create New Collection</h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Collection Name *
                </label>
                <input
                  type="text"
                  required
                  value={colName}
                  onChange={(e) => setColName(e.target.value)}
                  placeholder="e.g. Full-Stack Starter Kit, Python Data Science..."
                  className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={colDesc}
                  onChange={(e) => setColDesc(e.target.value)}
                  placeholder="Brief description of what this collection is for..."
                  className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="colPublic"
                  checked={colPublic}
                  onChange={(e) => setColPublic(e.target.checked)}
                  className="rounded accent-emerald-500"
                />
                <label htmlFor="colPublic" className="text-xs text-slate-600 dark:text-slate-300">
                  Make collection public (shareable with community)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingCollection(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Create Collection
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((col) => (
              <div
                key={col.id}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase font-bold text-emerald-500">
                      {col.isPublic ? "Public Collection" : "Private"}
                    </span>
                    <button
                      onClick={() => handleDeleteCollection(col.id)}
                      className="text-slate-400 hover:text-red-500 p-1"
                      title="Delete collection"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{col.name}</h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{col.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{col._count?.resources ?? 0} resources</span>
                  <Link
                    href={`/collections/${col.slug}`}
                    className="text-emerald-500 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    View Collection <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MY SUBMISSIONS */}
      {tab === "submissions" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              My Resource Submissions ({submissions.length})
            </h2>
            <Link
              href="/submit"
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              + Submit Another
            </Link>
          </div>

          {submissions.length > 0 ? (
            <div className="space-y-3">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm text-slate-900 dark:text-white">{sub.name}</strong>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          sub.status === "APPROVED"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : sub.status === "REJECTED"
                            ? "bg-red-500/10 text-red-600 dark:text-red-400"
                            : sub.status === "NEEDS_CHANGES"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>

                    <a
                      href={sub.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-emerald-500 hover:underline block"
                    >
                      {sub.url}
                    </a>

                    {sub.moderatorNotes && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                        Moderator note: {sub.moderatorNotes}
                      </p>
                    )}
                    {sub.rejectionReason && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                        Rejection reason: {sub.rejectionReason}
                      </p>
                    )}
                  </div>

                  {sub.status === "APPROVED" && sub.resource && (
                    <Link
                      href={`/resources/${sub.resource.slug}`}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition text-center"
                    >
                      View Live Resource →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              You haven&apos;t submitted any resources yet. Found a great free tool?{" "}
              <Link href="/submit" className="text-emerald-500 underline font-semibold">
                Submit it here
              </Link>
              !
            </div>
          )}
        </div>
      )}

      {/* TAB 5: MY REVIEWS */}
      {tab === "reviews" && (
        <div className="space-y-4">
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            My Reviews ({reviews.length})
          </h2>

          {reviews.length > 0 ? (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <Link
                    href={`/resources/${rev.resource.slug}`}
                    className="font-bold text-sm text-slate-900 dark:text-white hover:text-emerald-500 transition"
                  >
                    {rev.resource.title}
                  </Link>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">{rev.reviewText}</p>
              </div>
            ))
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              You haven&apos;t written any reviews yet.
            </div>
          )}
        </div>
      )}

      {/* TAB 6: NOTIFICATIONS */}
      {tab === "notifications" && (
        <div className="space-y-4">
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            Notifications ({notifications.length})
          </h2>

          {notifications.length > 0 ? (
            <div className="space-y-2">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                >
                  <div className="space-y-0.5">
                    <strong className="text-xs font-bold text-slate-900 dark:text-white block">
                      {n.title}
                    </strong>
                    <p className="text-xs text-slate-500">{n.message}</p>
                  </div>
                  {n.link && (
                    <Link
                      href={n.link}
                      className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-emerald-500 hover:text-white transition"
                    >
                      View
                    </Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              No notifications yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
