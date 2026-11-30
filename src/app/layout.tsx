import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "ResourceVault – The Ultimate Free Learning & Digital Resources Directory",
  description:
    "Discover handpicked free online courses, developer tools, APIs, website templates, open-source projects, datasets, and digital assets. Verified quality without paywalls.",
  keywords: [
    "free resources",
    "developer tools",
    "free online courses",
    "open source",
    "datasets",
    "free APIs",
    "programming tutorials",
    "UI UX design",
    "ResourceVault",
  ],
  authors: [{ name: "ResourceVault Community" }],
  openGraph: {
    title: "ResourceVault – Discover. Learn. Build. For Free.",
    description: "The community-powered platform for high quality free digital resources.",
    type: "website",
    siteName: "ResourceVault",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full dark">
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 antialiased selection:bg-emerald-500/20 selection:text-emerald-500">
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
