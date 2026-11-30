import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Clean previous records
  await prisma.moderationLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.resourceHealthCheck.deleteMany();
  await prisma.verificationRecord.deleteMany();
  await prisma.report.deleteMany();
  await prisma.collectionResource.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.review.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.resourceTag.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.profile.deleteMany();

  console.log("🧹 Cleaned database tables.");

  // 1. Create Profiles
  const defaultPassword = await bcrypt.hash("admin123", 10);
  const demoPassword = await bcrypt.hash("demo123", 10);

  const admin = await prisma.profile.create({
    data: {
      email: "admin@resourcevault.io",
      name: "Alex Rivera",
      username: "admin",
      role: "ADMIN",
      passwordHash: defaultPassword,
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces",
      bio: "Platform Lead & Principal Curator at ResourceVault. Passionate about democratic access to digital education.",
      githubUrl: "https://github.com",
      twitterUrl: "https://twitter.com",
      websiteUrl: "https://resourcevault.io",
    },
  });

  const moderator = await prisma.profile.create({
    data: {
      email: "moderator@resourcevault.io",
      name: "Sarah Chen",
      username: "sarahc",
      role: "MODERATOR",
      passwordHash: demoPassword,
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=faces",
      bio: "Open Source Advocate & Community Moderator. Checking links, vetting tools, keeping ResourceVault spam-free.",
      githubUrl: "https://github.com",
    },
  });

  const demoUser = await prisma.profile.create({
    data: {
      email: "demo@resourcevault.io",
      name: "Marcus Sterling",
      username: "marcus_dev",
      role: "USER",
      passwordHash: demoPassword,
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces",
      bio: "Full-stack developer building side projects. Lifelong learner and open-source enthusiast.",
      githubUrl: "https://github.com",
    },
  });

  console.log("👤 Created 3 profiles (Admin, Moderator, Demo User).");

  // 2. Create Categories (all 16 from prompt)
  const categoriesData = [
    {
      name: "Free Online Courses",
      slug: "free-online-courses",
      description: "University courses, structured syllabi, and interactive academies with zero cost.",
      icon: "GraduationCap",
      color: "indigo",
      displayOrder: 1,
    },
    {
      name: "Programming Tutorials",
      slug: "programming-tutorials",
      description: "Step-by-step guides, interactive coding katas, and language mastery tracks.",
      icon: "Code2",
      color: "blue",
      displayOrder: 2,
    },
    {
      name: "Developer Tools",
      slug: "developer-tools",
      description: "Essential IDEs, CLI utilities, debuggers, and workflow enhancers.",
      icon: "Terminal",
      color: "emerald",
      displayOrder: 3,
    },
    {
      name: "Free Software",
      slug: "free-software",
      description: "Full-fledged desktop and web applications without paywalls or subscriptions.",
      icon: "Laptop",
      color: "cyan",
      displayOrder: 4,
    },
    {
      name: "APIs & Developer Services",
      slug: "apis-developer-services",
      description: "Public APIs, backend-as-a-service, authentication, and cloud infrastructure.",
      icon: "Server",
      color: "violet",
      displayOrder: 5,
    },
    {
      name: "UI/UX Design Resources",
      slug: "ui-ux-design",
      description: "Design systems, accessibility checklists, wireframe kits, and UX principles.",
      icon: "Palette",
      color: "pink",
      displayOrder: 6,
    },
    {
      name: "Website Templates",
      slug: "website-templates",
      description: "Ready-to-deploy landing pages, portfolio templates, and web starter kits.",
      icon: "LayoutTemplate",
      color: "rose",
      displayOrder: 7,
    },
    {
      name: "Figma Resources",
      slug: "figma-resources",
      description: "Community UI components, mobile screens, mockups, and plugins.",
      icon: "Figma",
      color: "amber",
      displayOrder: 8,
    },
    {
      name: "Open-Source Projects",
      slug: "open-source-projects",
      description: "Battle-tested open-source libraries, frameworks, and community repositories.",
      icon: "GitFork",
      color: "green",
      displayOrder: 9,
    },
    {
      name: "Datasets",
      slug: "datasets",
      description: "High quality public datasets for data science, ML benchmarks, and research.",
      icon: "Database",
      color: "teal",
      displayOrder: 10,
    },
    {
      name: "AI Tools",
      slug: "ai-tools",
      description: "Generative AI, local LLM runtimes, prompt studios, and synthetic data tools.",
      icon: "Sparkles",
      color: "purple",
      displayOrder: 11,
    },
    {
      name: "E-books and Documentation",
      slug: "ebooks-documentation",
      description: "Official tech documentation, free programming e-books, and reference sheets.",
      icon: "BookOpen",
      color: "sky",
      displayOrder: 12,
    },
    {
      name: "Icons, Fonts & Illustrations",
      slug: "icons-fonts-illustrations",
      description: "Royalty-free vector icons, commercial web fonts, and SVGs.",
      icon: "Shapes",
      color: "orange",
      displayOrder: 13,
    },
    {
      name: "Productivity Tools",
      slug: "productivity-tools",
      description: "Note-taking, project trackers, time blocking, and distraction blockers.",
      icon: "CheckCircle2",
      color: "yellow",
      displayOrder: 14,
    },
    {
      name: "Career & Interview Prep",
      slug: "career-interview-prep",
      description: "System design primers, algorithm problem sets, resume review, and roadmaps.",
      icon: "Briefcase",
      color: "red",
      displayOrder: 15,
    },
    {
      name: "Certifications & Platforms",
      slug: "certifications-platforms",
      description: "Accredited certifications, continuous learning portals, and badges.",
      icon: "Award",
      color: "lime",
      displayOrder: 16,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categoryMap.set(cat.slug, created.id);
  }
  console.log(`📂 Created ${categoriesData.length} categories.`);

  // 3. Subcategories
  const subcategoriesData = [
    { catSlug: "free-online-courses", name: "Computer Science", slug: "computer-science" },
    { catSlug: "free-online-courses", name: "Web Development", slug: "web-development" },
    { catSlug: "free-online-courses", name: "Mathematics & Data", slug: "mathematics-data" },
    { catSlug: "developer-tools", name: "Web Editors & IDEs", slug: "web-editors-ides" },
    { catSlug: "developer-tools", name: "Git & Version Control", slug: "git-version-control" },
    { catSlug: "developer-tools", name: "CSS & UI Frameworks", slug: "css-ui-frameworks" },
    { catSlug: "ai-tools", name: "Local Inference & LLMs", slug: "local-inference-llms" },
    { catSlug: "ai-tools", name: "Model Hubs & Fine-tuning", slug: "model-hubs" },
    { catSlug: "datasets", name: "Machine Learning Benchmarks", slug: "ml-benchmarks" },
    { catSlug: "datasets", name: "Government & Public Data", slug: "public-data" },
    { catSlug: "icons-fonts-illustrations", name: "Vector Icons", slug: "vector-icons" },
    { catSlug: "icons-fonts-illustrations", name: "Open Source Typography", slug: "typography" },
    { catSlug: "career-interview-prep", name: "Developer Roadmaps", slug: "developer-roadmaps" },
    { catSlug: "career-interview-prep", name: "Algorithms & Problem Solving", slug: "algorithms" },
  ];

  const subcategoryMap = new Map<string, string>();
  for (const sub of subcategoriesData) {
    const categoryId = categoryMap.get(sub.catSlug);
    if (categoryId) {
      const created = await prisma.subcategory.create({
        data: {
          categoryId,
          name: sub.name,
          slug: sub.slug,
        },
      });
      subcategoryMap.set(`${sub.catSlug}:${sub.slug}`, created.id);
    }
  }

  // 4. Tags
  const tagNames = [
    "JavaScript", "TypeScript", "React", "Python", "Next.js", "CSS", 
    "Machine Learning", "LLM", "Open Source", "Free Tier", "Vector", "Figma", 
    "SQL", "Git", "API", "Cheatsheet", "System Design", "Algorithms",
    "Computer Science", "Harvard", "MIT", "Self-Hosted", "Zero Signup"
  ];

  const tagMap = new Map<string, string>();
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const created = await prisma.tag.create({
      data: { name, slug },
    });
    tagMap.set(name, created.id);
  }

  // 5. Seed Resources (26 Real, Verified Resources)
  const resourcesData = [
    {
      title: "GitHub",
      slug: "github",
      shortDescription: "The world's leading developer platform for version control and collaborative software development.",
      description: "GitHub is the standard home for open-source codebases, offering unlimited free public repositories, free private repos with generous collaborative features, GitHub Actions CI/CD minutes, GitHub Pages hosting, and security scanning tools.",
      url: "https://github.com",
      logoUrl: "https://github.githubassets.com/favicons/favicon.svg",
      catSlug: "developer-tools",
      subSlug: "git-version-control",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web, Mac, Windows, Linux, iOS, Android",
      isOpenSource: false,
      noSignupRequired: false,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.9,
      totalReviews: 24,
      bookmarkCount: 182,
      tags: ["Git", "Open Source", "Developer Tools"],
    },
    {
      title: "freeCodeCamp",
      slug: "freecodecamp",
      shortDescription: "Interactive, 100% free coding curriculum offering verified certifications in web development, Python, and data science.",
      description: "freeCodeCamp is a non-profit donor-supported academy that has helped over 40,000 graduates get tech jobs. Complete thousands of hands-on interactive coding challenges covering HTML5, CSS3, modern JavaScript, React, Node.js, and Machine Learning with Python.",
      url: "https://www.freecodecamp.org",
      logoUrl: "https://cdn.freecodecamp.org/universal/favicons/favicon.ico",
      catSlug: "free-online-courses",
      subSlug: "web-development",
      pricing: "FREE",
      skillLevel: "BEGINNER",
      resourceType: "COURSE",
      platforms: "Web",
      isOpenSource: true,
      githubUrl: "https://github.com/freeCodeCamp/freeCodeCamp",
      noSignupRequired: false,
      isOfflineAvailable: false,
      hasCertification: true,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.95,
      totalReviews: 42,
      bookmarkCount: 230,
      tags: ["JavaScript", "React", "Python", "Open Source"],
    },
    {
      title: "MDN Web Docs",
      slug: "mdn-web-docs",
      shortDescription: "The definitive reference documentation and learning platform for web standards: HTML, CSS, and JavaScript.",
      description: "Maintained by Mozilla and an open community of contributors, MDN Web Docs is the gold standard documentation for web developers worldwide. Includes browser compatibility tables, interactive examples, accessibility guidelines, and detailed API specs.",
      url: "https://developer.mozilla.org",
      logoUrl: "https://developer.mozilla.org/favicon-48x48.png",
      catSlug: "ebooks-documentation",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "DOCUMENTATION",
      platforms: "Web",
      isOpenSource: true,
      githubUrl: "https://github.com/mdn/content",
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 5.0,
      totalReviews: 38,
      bookmarkCount: 310,
      tags: ["JavaScript", "CSS", "Open Source", "Cheatsheet"],
    },
    {
      title: "The Odin Project",
      slug: "the-odin-project",
      shortDescription: "A free, full-stack open-source curriculum designed to take complete beginners to employable software engineers.",
      description: "The Odin Project delivers a practical, project-driven web development pathway. Students build genuine portfolio projects using Git, terminal commands, modern JavaScript, Node.js or Ruby on Rails, and deploy them live to production.",
      url: "https://www.theodinproject.com",
      logoUrl: "https://www.theodinproject.com/favicon.ico",
      catSlug: "free-online-courses",
      subSlug: "web-development",
      pricing: "FREE",
      skillLevel: "BEGINNER",
      resourceType: "COURSE",
      platforms: "Web",
      isOpenSource: true,
      githubUrl: "https://github.com/TheOdinProject",
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: false,
      averageRating: 4.88,
      totalReviews: 19,
      bookmarkCount: 145,
      tags: ["JavaScript", "React", "Open Source"],
    },
    {
      title: "CS50: Introduction to Computer Science",
      slug: "cs50-harvard",
      shortDescription: "Harvard University's legendary entry-level computer science course taught by Professor David J. Malan.",
      description: "CS50 teaches students how to think algorithmically and solve problems efficiently. Topics include abstraction, algorithms, data structures, encapsulation, resource management, security, software engineering, and web development. Languages include C, Python, SQL, and JavaScript.",
      url: "https://cs50.harvard.edu",
      logoUrl: "https://cs50.harvard.edu/college/2024/fall/favicon.ico",
      catSlug: "free-online-courses",
      subSlug: "computer-science",
      pricing: "FREE",
      skillLevel: "BEGINNER",
      resourceType: "COURSE",
      platforms: "Web",
      isOpenSource: true,
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: true,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.97,
      totalReviews: 35,
      bookmarkCount: 280,
      tags: ["Computer Science", "Harvard", "Python", "Algorithms", "SQL"],
    },
    {
      title: "MIT OpenCourseWare",
      slug: "mit-opencourseware",
      shortDescription: "Unfettered, public digital publication of virtually all MIT undergraduate and graduate course content.",
      description: "MIT OpenCourseWare (OCW) provides free lecture videos, exams, lecture notes, and assignments from thousands of MIT classes, including Linear Algebra by Gilbert Strang, Introduction to Algorithms, and Distributed Systems.",
      url: "https://ocw.mit.edu",
      logoUrl: "https://ocw.mit.edu/favicon.ico",
      catSlug: "free-online-courses",
      subSlug: "computer-science",
      pricing: "FREE",
      skillLevel: "INTERMEDIATE",
      resourceType: "COURSE",
      platforms: "Web",
      isOpenSource: false,
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: true,
      averageRating: 4.92,
      totalReviews: 16,
      bookmarkCount: 172,
      tags: ["MIT", "Computer Science", "Algorithms"],
    },
    {
      title: "Hugging Face",
      slug: "hugging-face",
      shortDescription: "The premier collaborative platform and model hub for open-weights AI, datasets, and ML spaces.",
      description: "Hugging Face is where the global AI community hosts and runs open models. Browse over 500,000 public models (Llama, Mistral, Whisper, Stable Diffusion), explore thousands of curated datasets, and test models in interactive web Spaces.",
      url: "https://huggingface.co",
      logoUrl: "https://huggingface.co/front/assets/huggingface_logo-noborder.svg",
      catSlug: "ai-tools",
      subSlug: "model-hubs",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web, Python API",
      isOpenSource: true,
      githubUrl: "https://github.com/huggingface/transformers",
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.94,
      totalReviews: 28,
      bookmarkCount: 215,
      tags: ["Machine Learning", "LLM", "Python", "Open Source"],
    },
    {
      title: "Ollama",
      slug: "ollama",
      shortDescription: "Get up and running with large language models locally on macOS, Linux, and Windows with a single command.",
      description: "Ollama simplifies running models like Llama 3, Gemma, Mistral, and DeepSeek directly on your hardware. Includes a streamlined CLI, OpenAI-compatible local REST API, and native hardware acceleration support.",
      url: "https://ollama.com",
      logoUrl: "https://ollama.com/public/ollama.png",
      catSlug: "ai-tools",
      subSlug: "local-inference-llms",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "SOFTWARE",
      platforms: "Mac, Windows, Linux",
      isOpenSource: true,
      githubUrl: "https://github.com/ollama/ollama",
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.96,
      totalReviews: 31,
      bookmarkCount: 260,
      tags: ["LLM", "Open Source", "Self-Hosted", "Zero Signup"],
    },
    {
      title: "Google AI Studio",
      slug: "google-ai-studio",
      shortDescription: "A web-based prototyping environment for rapid experimentation with Google's state-of-the-art Gemini models.",
      description: "Google AI Studio provides a fast, frictionless path to experiment with Gemini 1.5 Pro and Flash with massive context windows (up to 2M tokens). Test multimodal prompts with text, video, audio, and code, and export to Python, cURL, or TypeScript.",
      url: "https://aistudio.google.com",
      logoUrl: "https://www.gstatic.com/lamda/images/favicon_v1_150160cddff7fcd0cfc0.svg",
      catSlug: "ai-tools",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web",
      isOpenSource: false,
      noSignupRequired: false,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: false,
      averageRating: 4.82,
      totalReviews: 14,
      bookmarkCount: 130,
      tags: ["LLM", "API", "Free Tier"],
    },
    {
      title: "Kaggle Datasets",
      slug: "kaggle-datasets",
      shortDescription: "Over 300,000 public datasets and cloud GPU/TPU Jupyter notebooks for machine learning and analytics.",
      description: "Kaggle is the world's largest data science and machine learning community. Explore clean, tabular, image, audio, and NLP datasets with community discussions, automated data profiling, and free monthly GPU quota.",
      url: "https://www.kaggle.com/datasets",
      logoUrl: "https://www.kaggle.com/static/images/favicon.ico",
      catSlug: "datasets",
      subSlug: "ml-benchmarks",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "DATASET",
      platforms: "Web",
      isOpenSource: false,
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: true,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: false,
      isEditorsPick: true,
      averageRating: 4.87,
      totalReviews: 22,
      bookmarkCount: 190,
      tags: ["Machine Learning", "Python", "SQL"],
    },
    {
      title: "Google Dataset Search",
      slug: "google-dataset-search",
      shortDescription: "A specialized search engine from Google to help researchers find datasets stored across thousands of repositories.",
      description: "Google Dataset Search indexes millions of open datasets across institutional archives, universities, international organizations, and government open data portals following schema.org standards.",
      url: "https://datasetsearch.research.google.com",
      logoUrl: "https://www.google.com/favicon.ico",
      catSlug: "datasets",
      subSlug: "public-data",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "DATASET",
      platforms: "Web",
      isOpenSource: false,
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "AUTOMATED_AND_VERIFIED",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: false,
      averageRating: 4.75,
      totalReviews: 9,
      bookmarkCount: 88,
      tags: ["Zero Signup"],
    },
    {
      title: "UCI Machine Learning Repository",
      slug: "uci-ml-repository",
      shortDescription: "The foundational academic repository of curated datasets used worldwide for empirical machine learning research.",
      description: "Maintained by the University of California, Irvine, this legendary archive houses standard benchmark datasets such as Iris, Adult Census, Wine Quality, and Heart Disease, complete with descriptive feature schemas and missing value statistics.",
      url: "https://archive.ics.uci.edu",
      logoUrl: "https://archive.ics.uci.edu/favicon.ico",
      catSlug: "datasets",
      subSlug: "ml-benchmarks",
      pricing: "FREE",
      skillLevel: "INTERMEDIATE",
      resourceType: "DATASET",
      platforms: "Web",
      isOpenSource: true,
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: true,
      averageRating: 4.85,
      totalReviews: 12,
      bookmarkCount: 105,
      tags: ["Machine Learning", "Zero Signup"],
    },
    {
      title: "Lucide Icons",
      slug: "lucide-icons",
      shortDescription: "Beautiful, consistent, open-source icon library with 1,400+ vector icons for React, Vue, Svelte, and vanilla web.",
      description: "A community-run fork of Feather Icons. Lucide offers an extensive, pixel-crisp collection of minimalist vector icons crafted on a 24x24 grid. Includes customizable stroke width, size, color, and tree-shakeable modern packages.",
      url: "https://lucide.dev",
      logoUrl: "https://lucide.dev/favicon.ico",
      catSlug: "icons-fonts-illustrations",
      subSlug: "vector-icons",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web, Node, Figma",
      isOpenSource: true,
      githubUrl: "https://github.com/lucide-icons/lucide",
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.98,
      totalReviews: 29,
      bookmarkCount: 240,
      tags: ["Vector", "React", "Open Source", "Zero Signup"],
    },
    {
      title: "Google Fonts",
      slug: "google-fonts",
      shortDescription: "Library of 1,500+ open-source typography families and variable fonts ready for web and print.",
      description: "Google Fonts provides high-performance typography delivered across a globally distributed CDN. Filter by style, language, and optical sizes, and integrate via CSS link tags or self-host freely under SIL Open Font Licenses.",
      url: "https://fonts.google.com",
      logoUrl: "https://fonts.gstatic.com/s/i/productlogos/fonts/v14/web-32dp/logo_fonts_color_1x_web_32dp.png",
      catSlug: "icons-fonts-illustrations",
      subSlug: "typography",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web, Desktop",
      isOpenSource: true,
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: true,
      isEditorsPick: false,
      averageRating: 4.9,
      totalReviews: 18,
      bookmarkCount: 160,
      tags: ["CSS", "Zero Signup", "Open Source"],
    },
    {
      title: "unDraw",
      slug: "undraw",
      shortDescription: "Constantly updated collection of beautiful SVG illustrations with on-the-fly primary color customization.",
      description: "Created by Katerina Limpitsouni, unDraw features hundreds of royalty-free, modern conceptual illustrations. Pick your brand's primary hex code in the color picker and download matching SVGs or PNGs for commercial websites without attribution.",
      url: "https://undraw.co",
      logoUrl: "https://undraw.co/favicon.ico",
      catSlug: "icons-fonts-illustrations",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web",
      isOpenSource: true,
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: true,
      averageRating: 4.89,
      totalReviews: 15,
      bookmarkCount: 175,
      tags: ["Vector", "Zero Signup"],
    },
    {
      title: "Unsplash",
      slug: "unsplash",
      shortDescription: "Over 5 million high-resolution, royalty-free photography assets contributed by global photographers.",
      description: "The internet's source for free, usable imagery. Unsplash images can be downloaded and used freely for both commercial and non-commercial projects without requiring permission or attribution.",
      url: "https://unsplash.com",
      logoUrl: "https://unsplash.com/favicon-32x32.png",
      catSlug: "ui-ux-design",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web, iOS, Android",
      isOpenSource: false,
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: false,
      averageRating: 4.8,
      totalReviews: 21,
      bookmarkCount: 140,
      tags: ["Free Tier", "Zero Signup"],
    },
    {
      title: "Figma Community",
      slug: "figma-community",
      shortDescription: "Thousands of free UI component kits, wireframe libraries, mobile app screens, and design plugins.",
      description: "The official creative commons ecosystem for Figma. Duplicate community-built design systems (Material Design 3, iOS 18, Tailwind UI clones), icon sets, and mockups directly into your Figma workspace with a single click.",
      url: "https://www.figma.com/community",
      logoUrl: "https://static.figma.com/app/icon/1/favicon.ico",
      catSlug: "figma-resources",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TEMPLATE",
      platforms: "Web, Mac, Windows",
      isOpenSource: false,
      noSignupRequired: false,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.93,
      totalReviews: 26,
      bookmarkCount: 220,
      tags: ["Figma", "Free Tier"],
    },
    {
      title: "StackBlitz",
      slug: "stackblitz",
      shortDescription: "Instant, full-stack web development environments running completely client-side via WebContainers.",
      description: "StackBlitz boots Node.js environments inside browser tabs in milliseconds. Experience zero latency local development, npm package installation without server containers, and instant branch preview sharing.",
      url: "https://stackblitz.com",
      logoUrl: "https://c.staticblitz.com/assets/favicon_sb-861fe1dd7abb8203c5123402e88665e84378de69405e2d6b6e4e13e002a2818f.svg",
      catSlug: "developer-tools",
      subSlug: "web-editors-ides",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web",
      isOpenSource: false,
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: true,
      isEditorsPick: false,
      averageRating: 4.86,
      totalReviews: 17,
      bookmarkCount: 135,
      tags: ["TypeScript", "Next.js", "React", "Zero Signup"],
    },
    {
      title: "Roadmap.sh",
      slug: "roadmap-sh",
      shortDescription: "Community-driven visual roadmaps, guides, and learning paths for software developers and DevOps engineers.",
      description: "Roadmap.sh is an open-source educational project providing interactive, curated step-by-step career roadmaps for Frontend, Backend, DevOps, Full Stack, AI Engineer, Cyber Security, and System Design.",
      url: "https://roadmap.sh",
      logoUrl: "https://roadmap.sh/manifest/icon-512x512.png",
      catSlug: "career-interview-prep",
      subSlug: "developer-roadmaps",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "DOCUMENTATION",
      platforms: "Web",
      isOpenSource: true,
      githubUrl: "https://github.com/kamranahmedse/developer-roadmap",
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.96,
      totalReviews: 33,
      bookmarkCount: 295,
      tags: ["Open Source", "Zero Signup", "System Design"],
    },
    {
      title: "Exercism",
      slug: "exercism",
      shortDescription: "Free code practice and human mentorship in 70+ programming languages with automated test suites.",
      description: "Exercism is a 100% free, non-profit code training platform. Solve structured coding exercises in Rust, Go, Python, C++, TypeScript, and Elixir, with feedback from an international network of experienced human mentors.",
      url: "https://exercism.org",
      logoUrl: "https://exercism.org/favicon.ico",
      catSlug: "programming-tutorials",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "COURSE",
      platforms: "Web, CLI",
      isOpenSource: true,
      githubUrl: "https://github.com/exercism",
      noSignupRequired: false,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: true,
      averageRating: 4.91,
      totalReviews: 16,
      bookmarkCount: 155,
      tags: ["Python", "TypeScript", "Algorithms", "Open Source"],
    },
    {
      title: "Public APIs Collection",
      slug: "public-apis",
      shortDescription: "A collective list of free, public APIs for developers building prototypes, hackathons, and applications.",
      description: "Over 1,400 open APIs categorized across Weather, Finance, Machine Learning, Sports, Games, Music, and Geolocation. Detailed indicators for Auth requirements (API key, OAuth, none), HTTPS support, and CORS availability.",
      url: "https://github.com/public-apis/public-apis",
      logoUrl: "https://github.githubassets.com/favicons/favicon.svg",
      catSlug: "apis-developer-services",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "API",
      platforms: "Web",
      isOpenSource: true,
      githubUrl: "https://github.com/public-apis/public-apis",
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: false,
      averageRating: 4.88,
      totalReviews: 25,
      bookmarkCount: 260,
      tags: ["API", "Open Source", "Zero Signup"],
    },
    {
      title: "Supabase",
      slug: "supabase",
      shortDescription: "The open-source Firebase alternative featuring Postgres, instant REST & GraphQL APIs, Auth, and Storage.",
      description: "Supabase provides an enterprise Postgres database with real-time subscriptions, Row-Level Security, serverless edge functions, AI vector embeddings (pgvector), and a generous free tier for developers.",
      url: "https://supabase.com",
      logoUrl: "https://supabase.com/favicon/favicon-32x32.png",
      catSlug: "apis-developer-services",
      pricing: "FREEMIUM",
      skillLevel: "INTERMEDIATE",
      resourceType: "TOOL",
      platforms: "Web",
      isOpenSource: true,
      githubUrl: "https://github.com/supabase/supabase",
      noSignupRequired: false,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.93,
      totalReviews: 30,
      bookmarkCount: 275,
      tags: ["SQL", "Open Source", "API", "Free Tier"],
    },
    {
      title: "Tailwind CSS",
      slug: "tailwind-css",
      shortDescription: "A utility-first CSS framework packed with classes that can be composed to build any design directly in markup.",
      description: "Tailwind CSS revolutionizes modern frontend development with atomic design utility classes, arbitrary value support, built-in dark mode variants, zero runtime CSS footprint, and lightning-fast compiler performance.",
      url: "https://tailwindcss.com",
      logoUrl: "https://tailwindcss.com/favicons/favicon-32x32.png",
      catSlug: "developer-tools",
      subSlug: "css-ui-frameworks",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web, Node CLI",
      isOpenSource: true,
      githubUrl: "https://github.com/tailwindlabs/tailwindcss",
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: true,
      averageRating: 4.95,
      totalReviews: 34,
      bookmarkCount: 310,
      tags: ["CSS", "React", "Next.js", "Open Source"],
    },
    {
      title: "Khan Academy",
      slug: "khan-academy",
      shortDescription: "Free, world-class education for anyone, anywhere across mathematics, computer programming, and sciences.",
      description: "Khan Academy provides mastery-based instructional videos, practice exercises, and personalized learning dashboards spanning algebra, calculus, organic chemistry, microeconomics, and introductory computing.",
      url: "https://www.khanacademy.org",
      logoUrl: "https://www.khanacademy.org/favicon.ico",
      catSlug: "free-online-courses",
      subSlug: "mathematics-data",
      pricing: "FREE",
      skillLevel: "BEGINNER",
      resourceType: "COURSE",
      platforms: "Web, iOS, Android",
      isOpenSource: false,
      noSignupRequired: true,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: true,
      averageRating: 4.91,
      totalReviews: 18,
      bookmarkCount: 165,
      tags: ["Computer Science", "Zero Signup"],
    },
    {
      title: "NPTEL",
      slug: "nptel",
      shortDescription: "India's largest online repository of high-level engineering, science, and humanities courses by IITs and IISc.",
      description: "The National Programme on Technology Enhanced Learning (NPTEL) offers thousands of rigorous, semester-long undergraduate and postgraduate courses taught by distinguished professors from India's Premier IITs.",
      url: "https://nptel.ac.in",
      logoUrl: "https://nptel.ac.in/assets/images/nptel_logo.png",
      catSlug: "certifications-platforms",
      pricing: "FREE",
      skillLevel: "ADVANCED",
      resourceType: "COURSE",
      platforms: "Web, YouTube",
      isOpenSource: false,
      noSignupRequired: true,
      isOfflineAvailable: true,
      hasCertification: true,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: false,
      isTrending: false,
      isEditorsPick: false,
      averageRating: 4.79,
      totalReviews: 14,
      bookmarkCount: 95,
      tags: ["Algorithms", "Computer Science"],
    },
    {
      title: "Vercel",
      slug: "vercel",
      shortDescription: "The frontend cloud platform optimized for Next.js, React, and serverless web applications.",
      description: "Vercel provides developer workflow automation, preview deployments on every Git push, edge networks, serverless functions, and free hobby hosting for personal projects with custom domains and SSL out of the box.",
      url: "https://vercel.com",
      logoUrl: "https://assets.vercel.com/image/upload/front/favicon/vercel/favicon.ico",
      catSlug: "developer-tools",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      platforms: "Web, CLI",
      isOpenSource: false,
      noSignupRequired: false,
      isOfflineAvailable: false,
      hasCertification: false,
      verificationStatus: "VERIFIED",
      verificationMethod: "MANUAL_REVIEW",
      isFeatured: true,
      isTrending: true,
      isEditorsPick: false,
      averageRating: 4.87,
      totalReviews: 20,
      bookmarkCount: 180,
      tags: ["Next.js", "React", "Free Tier"],
    },
  ];

  const createdResources = [];
  for (const item of resourcesData) {
    const categoryId = categoryMap.get(item.catSlug);
    if (!categoryId) continue;

    const subcategoryId = item.subSlug ? subcategoryMap.get(`${item.catSlug}:${item.subSlug}`) : undefined;

    const resource = await prisma.resource.create({
      data: {
        title: item.title,
        slug: item.slug,
        shortDescription: item.shortDescription,
        description: item.description,
        url: item.url,
        logoUrl: item.logoUrl,
        categoryId,
        subcategoryId,
        pricing: item.pricing,
        skillLevel: item.skillLevel,
        resourceType: item.resourceType,
        platforms: item.platforms,
        isOpenSource: item.isOpenSource,
        githubUrl: item.githubUrl,
        noSignupRequired: item.noSignupRequired,
        isOfflineAvailable: item.isOfflineAvailable,
        hasCertification: item.hasCertification,
        verificationStatus: item.verificationStatus,
        verificationMethod: item.verificationMethod,
        lastVerifiedAt: new Date(),
        isFeatured: item.isFeatured,
        isTrending: item.isTrending,
        isEditorsPick: item.isEditorsPick,
        averageRating: item.averageRating,
        totalReviews: item.totalReviews,
        bookmarkCount: item.bookmarkCount,
        viewsCount: Math.floor(Math.random() * 800) + 200,
        status: "APPROVED",
        submittedById: admin.id,
      },
    });

    createdResources.push(resource);

    // Link Tags
    for (const tagName of item.tags) {
      const tagId = tagMap.get(tagName);
      if (tagId) {
        await prisma.resourceTag.create({
          data: {
            resourceId: resource.id,
            tagId,
          },
        });
      }
    }

    // Add a Verification Record
    await prisma.verificationRecord.create({
      data: {
        resourceId: resource.id,
        verifiedById: moderator.id,
        method: item.verificationMethod || "MANUAL_REVIEW",
        notes: `Verified accessible, HTTPS certified, content matches description. Checked pricing tier: ${item.pricing}.`,
        isUrlAccessible: true,
        isPricingAccurate: true,
        isMaintained: true,
        badgeAwarded: "VERIFIED",
      },
    });

    // Add a Health Check record
    await prisma.resourceHealthCheck.create({
      data: {
        resourceId: resource.id,
        httpStatus: 200,
        isAccessible: true,
        responseTimeMs: Math.floor(Math.random() * 180) + 40,
        redirectUrl: null,
        errorMessage: null,
      },
    });
  }

  console.log(`💎 Created ${createdResources.length} verified resources with health checks & badges.`);

  // 6. Seed Detailed Reviews
  const reviewsData = [
    {
      resourceSlug: "freecodecamp",
      userId: demoUser.id,
      rating: 5,
      title: "The best starting point for any aspiring programmer",
      reviewText: "freeCodeCamp took me from zero knowledge to building full-stack applications. The bite-sized challenges reduce cognitive overload, and the required certification projects force you to think independently without holding your hand.",
      pros: "100% free forever, no hidden paywalls, great community forum, certificates you can link on LinkedIn.",
      cons: "Some intermediate concepts can feel like a steep jump from guided exercises.",
      useCase: "Self-taught web development transition and interview practice.",
    },
    {
      resourceSlug: "ollama",
      userId: demoUser.id,
      rating: 5,
      title: "Running local LLMs has never been this painless",
      reviewText: "Before Ollama, compiling llama.cpp or setting up Python virtual environments on Windows/Mac was a chore. Ollama turns local model inference into a simple `ollama run llama3` terminal command. The API compatibility with OpenAI is a game-changer.",
      pros: "Blazing fast setup, local privacy, zero subscription fees, OpenAI drop-in endpoint.",
      cons: "Requires a decent GPU/RAM for 70B parameter models.",
      useCase: "Building offline AI agents and private code assistants.",
    },
    {
      resourceSlug: "mdn-web-docs",
      userId: moderator.id,
      rating: 5,
      title: "The eternal bible of web development",
      reviewText: "Every web developer opens MDN multiple times a week. The browser compatibility tables alone have saved hundreds of development hours. The interactive live code snippets give instant clarity on CSS grid and flexbox properties.",
      pros: "Accurate, authoritative, maintained by browser vendors, completely free of fluff.",
      cons: "Can occasionally be overwhelming for complete day-one beginners.",
      useCase: "Daily web development reference and API lookups.",
    },
    {
      resourceSlug: "lucide-icons",
      userId: demoUser.id,
      rating: 5,
      title: "Replaced all my icon sets with Lucide",
      reviewText: "The consistency across the icons is top-notch. Clean 24x24 pixel grid alignment, easily customizable stroke width, and tree-shaking in React means my bundles stay light.",
      pros: "Huge variety of 1,400+ icons, zero bloat, easy React component import.",
      cons: "None found so far.",
      useCase: "Modern SaaS UI design and dashboard components.",
    },
  ];

  for (const rev of reviewsData) {
    const res = createdResources.find((r) => r.slug === rev.resourceSlug);
    if (res) {
      await prisma.review.create({
        data: {
          resourceId: res.id,
          userId: rev.userId,
          rating: rev.rating,
          title: rev.title,
          reviewText: rev.reviewText,
          pros: rev.pros,
          cons: rev.cons,
          useCase: rev.useCase,
          isHelpfulCount: 8,
          status: "ACTIVE",
        },
      });
    }
  }

  // 7. Seed Bookmarks for Demo User
  const bookmarkedSlugs = ["github", "freecodecamp", "ollama", "mdn-web-docs", "lucide-icons"];
  for (const slug of bookmarkedSlugs) {
    const res = createdResources.find((r) => r.slug === slug);
    if (res) {
      await prisma.bookmark.create({
        data: {
          userId: demoUser.id,
          resourceId: res.id,
        },
      });
    }
  }

  // 8. Seed Curated Collections
  const col1 = await prisma.collection.create({
    data: {
      userId: admin.id,
      name: "Web Development Starter Pack",
      slug: "web-development-starter-pack",
      description: "Everything a beginner or junior developer needs to go from zero to deploying production web applications without spending a dime.",
      isPublic: true,
      followersCount: 42,
    },
  });

  const col1Slugs = ["freecodecamp", "the-odin-project", "mdn-web-docs", "tailwind-css", "github", "stackblitz"];
  for (const slug of col1Slugs) {
    const res = createdResources.find((r) => r.slug === slug);
    if (res) {
      await prisma.collectionResource.create({
        data: {
          collectionId: col1.id,
          resourceId: res.id,
          note: "Essential core tool for this roadmap.",
        },
      });
    }
  }

  const col2 = await prisma.collection.create({
    data: {
      userId: admin.id,
      name: "Free AI & Machine Learning Toolkit",
      slug: "free-ai-machine-learning-toolkit",
      description: "High quality open-source models, local inference runtimes, dataset repositories, and experimentation sandboxes.",
      isPublic: true,
      followersCount: 89,
    },
  });

  const col2Slugs = ["ollama", "hugging-face", "google-ai-studio", "kaggle-datasets", "uci-ml-repository"];
  for (const slug of col2Slugs) {
    const res = createdResources.find((r) => r.slug === slug);
    if (res) {
      await prisma.collectionResource.create({
        data: {
          collectionId: col2.id,
          resourceId: res.id,
          note: "Top tier free AI platform.",
        },
      });
    }
  }

  const col3 = await prisma.collection.create({
    data: {
      userId: moderator.id,
      name: "Modern UI/UX Design Assets",
      slug: "modern-ui-ux-design-assets",
      description: "Handcrafted vectors, open typography, design systems and Figma resources for crisp digital products.",
      isPublic: true,
      followersCount: 65,
    },
  });

  const col3Slugs = ["lucide-icons", "google-fonts", "figma-community", "undraw", "unsplash"];
  for (const slug of col3Slugs) {
    const res = createdResources.find((r) => r.slug === slug);
    if (res) {
      await prisma.collectionResource.create({
        data: {
          collectionId: col3.id,
          resourceId: res.id,
        },
      });
    }
  }

  // 9. Seed Pending Submissions (For Admin Moderation Queue Demonstration)
  await prisma.submission.create({
    data: {
      userId: demoUser.id,
      name: "shadcn/ui",
      url: "https://ui.shadcn.com",
      shortDescription: "Beautifully designed components that you can copy and paste into your apps.",
      description: "Accessible and customizable components that you can copy and paste into your apps. Free. Open Source. Built with Radix UI and Tailwind CSS.",
      categoryId: categoryMap.get("developer-tools")!,
      tags: "React, Tailwind CSS, UI, Components",
      pricing: "FREE",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      logoUrl: "https://ui.shadcn.com/favicon.ico",
      whyUseThis: "It has completely transformed how frontend developers build modern React dashboards with full code ownership.",
      status: "PENDING",
    },
  });

  await prisma.submission.create({
    data: {
      userId: demoUser.id,
      name: "v0 by Vercel",
      url: "https://v0.dev",
      shortDescription: "Generative UI system powered by AI to rapidly prototype React components.",
      description: "v0 is a generative UI tool by Vercel that converts natural language prompts and image wireframes into production-ready React code styled with Tailwind CSS.",
      categoryId: categoryMap.get("ai-tools")!,
      tags: "AI, React, UI, Prototyping",
      pricing: "FREEMIUM",
      skillLevel: "ALL_LEVELS",
      resourceType: "TOOL",
      logoUrl: "https://v0.dev/favicon.ico",
      whyUseThis: "Super fast prototyping of UI ideas.",
      status: "UNDER_REVIEW",
      moderatorNotes: "Under review: need to verify free credits per month allowance.",
    },
  });

  // 10. Seed a Sample Broken Link Report (For Admin Reports Queue)
  const stackblitzRes = createdResources.find((r) => r.slug === "stackblitz");
  if (stackblitzRes) {
    await prisma.report.create({
      data: {
        resourceId: stackblitzRes.id,
        userId: demoUser.id,
        reason: "BROKEN_LINK",
        details: "Subdomain docs redirect had a temporary timeout yesterday, but home page works.",
        status: "OPEN",
      },
    });
  }

  // 11. Seed Admin Moderation Log
  await prisma.moderationLog.create({
    data: {
      moderatorId: admin.id,
      action: "APPROVE_SUBMISSION",
      targetType: "RESOURCE",
      targetId: createdResources[0].id,
      details: "Initial platform bootstrap verification and approval.",
    },
  });

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
