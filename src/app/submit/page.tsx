"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Send,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  PlusCircle,
  HelpCircle,
  Info,
} from "lucide-react";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  subcategories?: Array<{ id: string; name: string }>;
}

export default function SubmitResourcePage() {
  const router = useRouter();
  const { user } = useAuth();

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Form Fields
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [tags, setTags] = useState("");
  const [pricing, setPricing] = useState("FREE");
  const [skillLevel, setSkillLevel] = useState("ALL_LEVELS");
  const [resourceType, setResourceType] = useState("TOOL");
  const [logoUrl, setLogoUrl] = useState("");
  const [whyUseThis, setWhyUseThis] = useState("");
  const [supportingDoc, setSupportingDoc] = useState("");

  // Duplicate warning state
  const [duplicateWarning, setDuplicateWarning] = useState<any>(null);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories || []);
          if (data.categories?.length > 0) {
            setCategoryId(data.categories[0].id);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingCategories(false);
      }
    }
    loadCategories();
  }, []);

  // Live duplicate detector debounce
  useEffect(() => {
    if (!url.trim() && !name.trim()) {
      setDuplicateWarning(null);
      return;
    }

    const timer = setTimeout(async () => {
      setCheckingDuplicate(true);
      try {
        const res = await fetch("/api/submissions/check-duplicate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim(), url: url.trim() }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.isDuplicate) {
            setDuplicateWarning(data);
          } else {
            setDuplicateWarning(null);
          }
        }
      } catch {
        setDuplicateWarning(null);
      } finally {
        setCheckingDuplicate(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [name, url]);

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      window.location.href = "/login?redirect=/submit";
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          url: url.trim(),
          shortDescription: shortDescription.trim(),
          description: description.trim(),
          categoryId,
          subcategoryId: subcategoryId || undefined,
          tags: tags.trim(),
          pricing,
          skillLevel,
          resourceType,
          logoUrl: logoUrl.trim() || undefined,
          whyUseThis: whyUseThis.trim(),
          supportingDoc: supportingDoc.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit resource");
        return;
      }

      setIsSuccess(true);
    } catch {
      setError("Network error while submitting resource");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
          <Send className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sign in to Submit</h2>
        <p className="text-sm text-slate-500">
          To maintain quality and prevent spam, please sign in or use 1-click demo login before submitting a resource.
        </p>
        <div className="pt-2">
          <Link
            href="/login?redirect=/submit"
            className="inline-block px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Sign In or Demo Access
          </Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Submission Submitted!
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Thank you for contributing to ResourceVault! Your submission has entered the pending moderation queue. Our moderators will verify the official link, pricing tier, and details.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 text-left space-y-2">
          <div className="flex justify-between font-medium">
            <span>Status:</span>
            <span className="text-amber-500 font-bold uppercase">Pending Moderation Review</span>
          </div>
          <div className="flex justify-between">
            <span>Resource:</span>
            <strong className="text-slate-900 dark:text-white">{name}</strong>
          </div>
          <div className="flex justify-between">
            <span>URL:</span>
            <span className="font-mono truncate max-w-[200px]">{url}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Link
            href="/dashboard?tab=submissions"
            className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold transition"
          >
            Track in My Submissions
          </Link>
          <button
            onClick={() => {
              setIsSuccess(false);
              setName("");
              setUrl("");
              setShortDescription("");
              setDescription("");
              setTags("");
              setWhyUseThis("");
              setSupportingDoc("");
            }}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Submit Another Resource
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Community Directory Contribution</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Submit a Free Resource
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Help students and creators discover tools, courses, and datasets that are truly worth their time.
        </p>
      </div>

      {/* Duplicate Warning Alert */}
      {duplicateWarning && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5" />
          <div className="space-y-1">
            <strong className="block font-bold">Possible Duplicate Detected!</strong>
            <p>
              A resource matching this {duplicateWarning.type === "EXACT_URL" ? "URL" : "name"} already exists:{" "}
              <strong>&ldquo;{duplicateWarning.matchedTitle}&rdquo;</strong>.
            </p>
            {duplicateWarning.matchedSlug && (
              <Link
                href={`/resources/${duplicateWarning.matchedSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1 font-semibold underline text-amber-800 dark:text-amber-300 pt-1"
              >
                View Existing Resource <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6"
      >
        {/* Name & Official Website */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Resource Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Supabase, CS50, Lucide"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Official Website URL *
            </label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Short Description */}
        <div>
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            Short Description (1-2 sentences for cards) *
          </label>
          <input
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="e.g. The open-source Firebase alternative featuring PostgreSQL database and auth."
            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Detailed Description */}
        <div>
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            Detailed Description & Capabilities *
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide a comprehensive breakdown of features, what is included in the free tier, and why it is useful..."
            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Category & Subcategory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setSubcategoryId("");
              }}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Subcategory (optional)
            </label>
            <select
              value={subcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">None / General</option>
              {selectedCategory?.subcategories?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Pricing, Skill Level, Resource Type */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Pricing Model *
            </label>
            <select
              value={pricing}
              onChange={(e) => setPricing(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="FREE">100% Free Forever</option>
              <option value="FREEMIUM">Freemium (Free tier available)</option>
              <option value="FREE_TRIAL">Free Trial Available</option>
              <option value="PAID">Paid</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Skill Level *
            </label>
            <select
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL_LEVELS">All Levels</option>
              <option value="BEGINNER">Beginner Friendly</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Resource Type *
            </label>
            <select
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="TOOL">Developer Tool / Utility</option>
              <option value="COURSE">Online Course / Academy</option>
              <option value="SOFTWARE">Desktop Software</option>
              <option value="API">API / Cloud Service</option>
              <option value="TEMPLATE">Website Template / UI Kit</option>
              <option value="DATASET">Dataset / Benchmark</option>
              <option value="DOCUMENTATION">Documentation / Ebook</option>
            </select>
          </div>
        </div>

        {/* Tags & Logo URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Tags (comma separated) *
            </label>
            <input
              type="text"
              required
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. React, PostgreSQL, AI, Open Source"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Logo or Favicon URL (optional)
            </label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://example.com/favicon.ico"
              className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Why should the community use this? */}
        <div>
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            Why should the community use this resource? *
          </label>
          <textarea
            required
            rows={3}
            value={whyUseThis}
            onChange={(e) => setWhyUseThis(e.target.value)}
            placeholder="Explain what sets this resource apart from paid or inferior alternatives..."
            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Supporting Docs */}
        <div>
          <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
            Optional Supporting Documentation Link
          </label>
          <input
            type="url"
            value={supportingDoc}
            onChange={(e) => setSupportingDoc(e.target.value)}
            placeholder="https://docs.example.com"
            className="w-full px-3.5 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Trust Notice */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Verification Standards
          </div>
          <p>
            ResourceVault manually audits every submission to verify accessibility, accurate pricing, and absence of misleading claims. Submissions remain in the review queue until vetted.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition shadow-lg shadow-emerald-600/25 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {submitting ? "Submitting to Queue..." : "Submit Resource for Moderation"}
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
