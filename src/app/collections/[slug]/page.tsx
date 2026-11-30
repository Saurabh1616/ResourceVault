import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ResourceCard } from "@/components/ResourceCard";
import { FolderHeart, Share2, ArrowLeft, Layers, User, Sparkles, Check } from "lucide-react";
import { CollectionShareButton } from "@/components/CollectionShareButton";

interface CollectionDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CollectionDetailPage({ params }: CollectionDetailPageProps) {
  const { slug } = await params;
  const session = await getSession();

  const collection = await db.collection.findFirst({
    where: { slug },
    include: {
      user: {
        select: { id: true, name: true, username: true, avatarUrl: true, bio: true },
      },
      resources: {
        include: {
          resource: {
            include: {
              category: { select: { name: true, slug: true, icon: true } },
              resourceTags: { include: { tag: true } },
            },
          },
        },
      },
    },
  });

  if (!collection) {
    notFound();
  }

  // Check if private collection and visitor is not owner
  if (!collection.isPublic && collection.userId !== session?.id) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Private Collection</h2>
        <p className="text-sm text-slate-500 mt-2">
          This collection is set to private by its author.
        </p>
        <Link
          href="/collections"
          className="mt-4 inline-block px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
        >
          Browse Public Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Back button */}
      <div>
        <Link
          href="/collections"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-500 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Collections
        </Link>
      </div>

      {/* Header Info */}
      <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <FolderHeart className="w-3.5 h-3.5" />
              <span>Curated Toolkit • {collection.resources.length} Resources</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {collection.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {collection.description || "A curated compilation of free digital resources."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <CollectionShareButton title={collection.name} />
          </div>
        </div>

        {/* Curator details */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex items-center justify-center font-bold">
              {collection.user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={collection.user.avatarUrl} alt={collection.user.name} className="w-full h-full object-cover" />
              ) : (
                collection.user.name.charAt(0)
              )}
            </div>
            <div>
              <span className="font-semibold text-slate-900 dark:text-white">Curated by {collection.user.name}</span>
              <span className="text-slate-400 ml-1.5 font-mono">@{collection.user.username}</span>
            </div>
          </div>

          {session?.id === collection.userId && (
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-[10px]">
              You own this collection
            </span>
          )}
        </div>
      </div>

      {/* Resources in collection */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Included Resources ({collection.resources.length})
        </h2>

        {collection.resources.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collection.resources.map((item) => (
              <div key={item.id} className="flex flex-col space-y-2">
                <ResourceCard resource={item.resource as any} />
                {item.note && (
                  <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">Curator Note:</span> {item.note}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
            No resources added to this collection yet.
          </div>
        )}
      </div>
    </div>
  );
}
