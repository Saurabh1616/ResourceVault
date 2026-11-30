# ResourceVault 🌐💎
> **"Discover. Learn. Build. For Free."**
> The Ultimate Free Learning & Digital Resources Directory.

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live%20Demo-black?style=for-the-badge&logo=vercel)](https://resource-vault-zeta.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Saurabh1616%2FResourceVault-blue?style=for-the-badge&logo=github)](https://github.com/Saurabh1616/ResourceVault)

- 🚀 **Live Production Application:** [https://resource-vault-zeta.vercel.app](https://resource-vault-zeta.vercel.app)
- 🐙 **GitHub Repository:** [https://github.com/Saurabh1616/ResourceVault](https://github.com/Saurabh1616/ResourceVault)

ResourceVault is a community-powered platform where students, developers, designers, freelancers, and tech professionals discover, submit, review, rate, and share high-quality free digital resources.

---

## 🌟 Key Highlights & Philosophy
- **Quality over Quantity:** Not an ordinary link aggregator; every resource has honest pricing disclosures, target skill levels, and structured verification audits.
- **Verification Integrity:** Structured badges (*Verified – Manually Reviewed*, *Community Recommended*, *Recently Checked*, *Reported Issue*) backed by audit dates, moderator records, and notes.
- **SSRF-Protected Link Health Monitor:** Real-time endpoint accessibility monitoring, latency metrics, and automated link checks protected against SSRF attacks (blocking localhost, 127.0.0.1, and private IP ranges).
- **Duplicate Detection Engine:** Real-time URL normalization and domain matching warning users before duplicate submissions enter the queue.
- **Curated Collections & Toolkits:** Shareable public packs (e.g. *Web Development Starter Pack*, *Free AI & ML Toolkit*) navigable without requiring an account.
- **Resource Comparison Engine:** Side-by-side comparison matrix of up to 3 resources evaluating licensing, pricing, offline availability, certifications, and community feedback.

---

## 🚀 Realistic Authentication & Multi-Role Access

ResourceVault includes production-grade authentication with 4 ways to access and test:

### 1. ⚡ 1-Click Fast Switch (Instant Demo Access)
On `/login`, click any of the preset role pills to log in immediately:
- **👑 Admin Button:** Instantly logs in as Platform Administrator.
- **🛡️ Moderator Button:** Instantly logs in as Community Moderator.
- **👤 Demo User Button:** Instantly logs in as Active Contributor.

### 2. 🔑 Pre-Seeded Credentials (Email & Password)
| Role | Email | Password | Username | Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **👑 Admin** | `admin@resourcevault.io` | `admin123` | `@admin` | Full control: Moderation queue, user roles, edit/delete resources, system logs |
| **🛡️ Moderator** | `moderator@resourcevault.io` | `demo123` | `@sarahc` | Review submissions, approve/reject, run link health checks, resolve reports |
| **👤 Demo User** | `demo@resourcevault.io` | `demo123` | `@marcus_dev` | Submit resources, save bookmarks, create custom collections, write reviews |

### 3. 🌐 Social Authentication (Google & GitHub)
Click **"Continue with Google"** or **"Continue with GitHub"** on `/login` or `/signup`. A realistic modal allows:
- Selecting simulated pre-configured accounts (e.g. *Saurabh Sharma*, *Sarah Jenkins*, *Elena Rostova*).
- Entering your own custom name & email address with automated Dicebear/Unsplash avatar generation.

### 4. 📝 Real User Registration & Password Recovery
- **Sign Up (`/signup`):** Register any new email, username, and password. Accounts are instantly stored with bcrypt password hashing.
- **Password Reset (`/forgot-password` & `/reset-password`):** Request secure single-use reset tokens to recover or reset passwords.

---

## 🛠️ Technology Stack

- **Framework:** Next.js 16 (App Router, Server Components & Route Handlers)
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS v4 with dark & light theme tokens inspired by Linear, GitHub, and Vercel
- **Database & ORM:** Prisma 6 with SQLite for zero-setup local execution + full PostgreSQL / Supabase migration script
- **Icons:** Lucide Icons
- **Security:** HMAC-signed session cookies, bcrypt password hashing, Zod schema validation, SSRF protection filters

---

## 🗄️ Database Architecture (16 Models)

The database schema matches the 16 core models specified in the requirements:

1. `profiles`: User accounts, avatars, bios, roles (`ADMIN`, `MODERATOR`, `USER`), and suspension flags.
2. `categories`: 16 core categories with display orders, colors, and Lucide icons.
3. `subcategories`: Hierarchical subcategories (e.g., Computer Science, Local LLMs, Web Editors).
4. `tags`: Technology tags (e.g., React, Python, Machine Learning, Open Source).
5. `resource_tags`: Many-to-many junction table linking resources and tags.
6. `resources`: Approved resources with pricing tier, skill level, platforms, open-source status, and average rating.
7. `submissions`: Community submission queue with status (`PENDING`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `NEEDS_CHANGES`).
8. `reviews`: 1-5 star ratings with written review, pros, cons, and intended use cases (one active review per user per resource).
9. `bookmarks`: User bookmark junction table.
10. `collections`: User-curated custom toolkits (public or private).
11. `collection_resources`: Resources added to custom collections with curator notes.
12. `reports`: Broken link and inaccurate information reports queue.
13. `verification_records`: Audit trail of verification methods, moderators, notes, and badges awarded.
14. `resource_health_checks`: Automated link availability pings, HTTP status, and latency ms.
15. `notifications`: In-app updates for submission approvals, feedback, and reviews.
16. `moderation_logs`: Immutable accountability logs of moderator actions.

---

## 📦 Getting Started

### 1. Prerequisites
- Node.js 18+ (tested on Node v20/v26)
- npm or pnpm

### 2. Installation
```bash
# Clone or navigate to the project directory
cd resource-vault

# Install dependencies
npm install
```

### 3. Initialize & Seed Database
```bash
# Push database schema to local SQLite (dev.db)
npm run db:push

# Seed with 26 real, verified digital resources & demo accounts
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Supabase PostgreSQL Migration

A complete PostgreSQL schema with Row-Level Security (RLS) is included in `supabase/supabase_schema.sql`.

To use Supabase:
1. Create a new project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Paste the contents of `supabase/supabase_schema.sql` and click **Run**.
4. In your `.env` file, update `DATABASE_URL` to your Supabase PostgreSQL connection string.

---

## 🔍 Key Feature Walkthrough

- **Explore Directory (`/explore`):** Filter by pricing, resource type, skill level, open source, no-signup required, and offline support with live search history and sorting.
- **Resource Details (`/resources/[slug]`):** Detailed breakdown, departure notice before external navigation, star rating distribution, verified audit history, and related tools.
- **Community Submission (`/submit`):** Real-time duplicate detection warning users if a resource URL or name already exists in the system.
- **Admin Suite (`/admin`):** Moderation queue for approving/rejecting submissions, directory manager, reports resolver, user suspension, and audit logs.
- **Link Health Monitor (`/health`):** Live uptime percentage, average response time, and on-demand link audits with SSRF security boundaries.
- **Resource Comparison (`/compare`):** Compare up to 3 tools side-by-side across 11 key criteria.
- **User Dashboard (`/dashboard`):** Manage bookmarks, create collections, track submissions, and edit profile settings.
