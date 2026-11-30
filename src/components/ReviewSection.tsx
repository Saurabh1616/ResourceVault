"use client";

import React, { useState } from "react";
import { Star, ThumbsUp, Trash2, Edit2, CheckCircle2, MessageSquare, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export interface ReviewItem {
  id: string;
  rating: number;
  title?: string | null;
  reviewText: string;
  pros?: string | null;
  cons?: string | null;
  useCase?: string | null;
  isHelpfulCount: number;
  createdAt: string | Date;
  user: {
    id: string;
    name: string;
    username: string;
    avatarUrl?: string | null;
  };
}

interface ReviewSectionProps {
  resourceId: string;
  averageRating: number;
  totalReviews: number;
  reviews: ReviewItem[];
}

export function ReviewSection({
  resourceId,
  averageRating,
  totalReviews,
  reviews: initialReviews,
}: ReviewSectionProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [currentAvg, setCurrentAvg] = useState(averageRating);
  const [currentTotal, setCurrentTotal] = useState(totalReviews);

  // Check if current logged-in user already wrote a review
  const existingUserReview = reviews.find((r) => r.user.id === user?.id);

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState(existingUserReview?.rating || 5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState(existingUserReview?.title || "");
  const [reviewText, setReviewText] = useState(existingUserReview?.reviewText || "");
  const [pros, setPros] = useState(existingUserReview?.pros || "");
  const [cons, setCons] = useState(existingUserReview?.cons || "");
  const [useCase, setUseCase] = useState(existingUserReview?.useCase || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Rating Distribution breakdown calculation
  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    const percentage = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { stars, count, percentage };
  });

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      window.location.href = `/login?redirect=${window.location.pathname}`;
      return;
    }

    if (reviewText.trim().length < 10) {
      setError("Review must be at least 10 characters long.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/resources/${resourceId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          title: title.trim() || undefined,
          reviewText: reviewText.trim(),
          pros: pros.trim() || undefined,
          cons: cons.trim() || undefined,
          useCase: useCase.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit review");
        return;
      }

      setCurrentAvg(data.averageRating);
      setCurrentTotal(data.totalReviews);

      // Update reviews list
      const updatedReview: ReviewItem = {
        ...data.review,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          avatarUrl: user.avatarUrl,
        },
      };

      setReviews((prev) => {
        const withoutOld = prev.filter((r) => r.user.id !== user.id);
        return [updatedReview, ...withoutOld];
      });

      setIsFormOpen(false);
    } catch {
      setError("Network error while submitting review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!confirm("Are you sure you want to delete your review?")) return;

    try {
      const res = await fetch(`/api/resources/${resourceId}/reviews`, {
        method: "DELETE",
      });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.user.id !== user?.id));
        setCurrentTotal((prev) => Math.max(0, prev - 1));
        // Reset form inputs
        setRating(5);
        setTitle("");
        setReviewText("");
        setPros("");
        setCons("");
        setUseCase("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Ratings Overview & Star Distribution Bars */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        {/* Left: Overall Score */}
        <div className="text-center md:border-r border-slate-100 dark:border-slate-800 md:pr-8">
          <div className="text-5xl font-black text-slate-900 dark:text-white">
            {currentAvg > 0 ? currentAvg.toFixed(1) : "0.0"}
          </div>
          <div className="flex items-center justify-center gap-1 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= Math.round(currentAvg)
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300 dark:text-slate-700"
                }`}
              />
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">Based on {currentTotal} verified ratings</p>
        </div>

        {/* Middle: Rating Distribution Bars */}
        <div className="space-y-2">
          {distribution.map(({ stars, count, percentage }) => (
            <div key={stars} className="flex items-center gap-3 text-xs">
              <span className="w-12 text-slate-500 font-medium">{stars} stars</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-8 text-right text-slate-400 font-mono text-[11px]">{count}</span>
            </div>
          ))}
        </div>

        {/* Right: Write Review Trigger */}
        <div className="text-center md:pl-6">
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
            {existingUserReview
              ? "You have already reviewed this resource."
              : "Have you used this resource? Share your feedback with the community."}
          </p>
          {existingUserReview ? (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  setRating(existingUserReview.rating);
                  setTitle(existingUserReview.title || "");
                  setReviewText(existingUserReview.reviewText);
                  setPros(existingUserReview.pros || "");
                  setCons(existingUserReview.cons || "");
                  setUseCase(existingUserReview.useCase || "");
                  setIsFormOpen(true);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit My Review
              </button>
              <button
                onClick={handleDeleteReview}
                className="p-2 rounded-xl text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                title="Delete my review"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsFormOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition shadow-sm"
            >
              Write a Review
            </button>
          )}
        </div>
      </div>

      {/* Review Form Drawer / Modal */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmitReview}
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-lg animate-in fade-in"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-500" />
              {existingUserReview ? "Edit Your Review" : "Write a Genuine Review"}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* Star selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Your Overall Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 -m-1 focus:outline-none"
                >
                  <Star
                    className={`w-6 h-6 transition ${
                      star <= (hoverRating || rating)
                        ? "fill-amber-400 text-amber-400 scale-110"
                        : "text-slate-300 dark:text-slate-700"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-semibold text-slate-500 ml-2">
                {rating === 5
                  ? "5 / 5 – Essential / Outstanding"
                  : rating === 4
                  ? "4 / 5 – Very Good"
                  : rating === 3
                  ? "3 / 5 – Decent / Usable"
                  : rating === 2
                  ? "2 / 5 – Needs Improvement"
                  : "1 / 5 – Poor / Misleading"}
              </span>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Review Headline (optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The most comprehensive free tutorial on modern Next.js"
              className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Written review */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Your Review & Experience *
            </label>
            <textarea
              required
              rows={4}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="What made this resource great? Did it save you money or time? Any hidden drawbacks?"
              className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Pros & Cons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                Pros (Highlights)
              </label>
              <input
                type="text"
                value={pros}
                onChange={(e) => setPros(e.target.value)}
                placeholder="e.g. 100% free, no credit card required, great docs"
                className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">
                Cons (Drawbacks / Limitations)
              </label>
              <input
                type="text"
                value={cons}
                onChange={(e) => setCons(e.target.value)}
                placeholder="e.g. API rate limits on free tier, steep learning curve"
                className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Intended Use Case */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Your Intended Use Case
            </label>
            <input
              type="text"
              value={useCase}
              onChange={(e) => setUseCase(e.target.value)}
              placeholder="e.g. Hackathon prototyping, university exams, side business SaaS"
              className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm disabled:opacity-50"
            >
              {submitting ? "Submitting..." : existingUserReview ? "Update Review" : "Publish Review"}
            </button>
          </div>
        </form>
      )}

      {/* Community Reviews Feed */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white">
          Community Reviews ({reviews.length})
        </h3>

        {reviews.length > 0 ? (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              {/* Author & Rating Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-bold overflow-hidden">
                    {rev.user.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={rev.user.avatarUrl} alt={rev.user.name} className="w-full h-full object-cover" />
                    ) : (
                      rev.user.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {rev.user.name}
                    </span>
                    <span className="text-[11px] text-slate-400 ml-1.5 font-mono">
                      @{rev.user.username}
                    </span>
                  </div>
                </div>

                {/* Stars */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-200 dark:text-slate-800"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Review Headline & Text */}
              {rev.title && (
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  {rev.title}
                </h4>
              )}

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {rev.reviewText}
              </p>

              {/* Pros & Cons tags if provided */}
              {(rev.pros || rev.cons) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                  {rev.pros && (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
                      <strong className="block text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-0.5">
                        Pros:
                      </strong>
                      {rev.pros}
                    </div>
                  )}
                  {rev.cons && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20">
                      <strong className="block text-[11px] uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-0.5">
                        Cons:
                      </strong>
                      {rev.cons}
                    </div>
                  )}
                </div>
              )}

              {/* Intended Use Case */}
              {rev.useCase && (
                <div className="text-[11px] text-slate-400">
                  <span className="font-medium text-slate-500">Tested use case:</span> {rev.useCase}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
            No community reviews yet. Be the first to share your experience with this resource!
          </div>
        )}
      </div>
    </div>
  );
}
