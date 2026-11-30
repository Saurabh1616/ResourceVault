import { db } from "./db";

export function normalizeUrl(rawUrl: string): string {
  try {
    let url = rawUrl.trim().toLowerCase();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    const parsed = new URL(url);
    let hostname = parsed.hostname.replace(/^www\./, "");
    let pathname = parsed.pathname.replace(/\/+$/, "");
    return `${hostname}${pathname}`;
  } catch {
    return rawUrl.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/+$/, "");
  }
}

export function extractDomain(rawUrl: string): string {
  try {
    let url = rawUrl.trim().toLowerCase();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export async function detectDuplicate(name: string, url: string) {
  const normalized = normalizeUrl(url);
  const domain = extractDomain(url);
  const cleanName = name.trim().toLowerCase();

  // 1. Search in existing approved resources
  const existingResources = await db.resource.findMany({
    select: { id: true, title: true, slug: true, url: true, status: true },
  });

  for (const res of existingResources) {
    const resNorm = normalizeUrl(res.url);
    const resDomain = extractDomain(res.url);
    const resName = res.title.toLowerCase();

    if (resNorm === normalized) {
      return {
        isDuplicate: true,
        type: "EXACT_URL",
        matchedTitle: res.title,
        matchedSlug: res.slug,
        status: res.status,
      };
    }

    if (domain && resDomain === domain) {
      return {
        isDuplicate: true,
        type: "SAME_DOMAIN",
        matchedTitle: res.title,
        matchedSlug: res.slug,
        status: res.status,
      };
    }

    if (resName === cleanName) {
      return {
        isDuplicate: true,
        type: "EXACT_NAME",
        matchedTitle: res.title,
        matchedSlug: res.slug,
        status: res.status,
      };
    }
  }

  // 2. Search in pending submissions
  const pendingSubmissions = await db.submission.findMany({
    where: { status: { in: ["PENDING", "UNDER_REVIEW"] } },
    select: { id: true, name: true, url: true, status: true },
  });

  for (const sub of pendingSubmissions) {
    const subNorm = normalizeUrl(sub.url);
    if (subNorm === normalized) {
      return {
        isDuplicate: true,
        type: "PENDING_SUBMISSION",
        matchedTitle: sub.name,
        status: sub.status,
      };
    }
  }

  return { isDuplicate: false };
}
