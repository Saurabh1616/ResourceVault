import { db } from "./db";

export function isSafeToPing(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host.startsWith("192.168.") ||
      host.startsWith("10.") ||
      host.startsWith("172.16.") ||
      host.startsWith("172.17.") ||
      host.startsWith("172.18.") ||
      host.startsWith("172.19.") ||
      host.startsWith("172.20.") ||
      host.startsWith("172.21.") ||
      host.startsWith("172.22.") ||
      host.startsWith("172.23.") ||
      host.startsWith("172.24.") ||
      host.startsWith("172.25.") ||
      host.startsWith("172.26.") ||
      host.startsWith("172.27.") ||
      host.startsWith("172.28.") ||
      host.startsWith("172.29.") ||
      host.startsWith("172.30.") ||
      host.startsWith("172.31.") ||
      host.startsWith("169.254.")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function pingResource(url: string) {
  if (!isSafeToPing(url)) {
    return {
      isAccessible: false,
      httpStatus: 403,
      responseTimeMs: 0,
      errorMessage: "Host address blocked by SSRF protection policies.",
    };
  }

  const start = Date.now();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url, {
      method: "HEAD", // Prefer lightweight HEAD request
      signal: controller.signal,
      headers: {
        "User-Agent": "ResourceVault-HealthMonitor/1.0 (+https://resourcevault.io)",
      },
    });

    clearTimeout(timeout);
    const latency = Date.now() - start;

    return {
      isAccessible: response.status < 400,
      httpStatus: response.status,
      responseTimeMs: latency,
      redirectUrl: response.redirected ? response.url : null,
      errorMessage: null,
    };
  } catch (err: any) {
    const latency = Date.now() - start;
    return {
      isAccessible: false,
      httpStatus: 0,
      responseTimeMs: latency,
      redirectUrl: null,
      errorMessage: err.message || "Connection timed out or network error",
    };
  }
}
