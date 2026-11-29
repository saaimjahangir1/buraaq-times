// Buraaq Tools catalog: every tool the site has or plans, with its default
// text and settings. Safe to import anywhere (no server code).
//
// A tool appears on the public site only when BOTH:
//   - `ready: true` here (its working interface exists in the code), and
//   - an admin has switched it on in CMS → Tools (or `defaultEnabled` is true).
// Admins can change every text and setting below without touching code; an
// empty field in the CMS falls back to these defaults.

export type ToolKind =
  | "page" // has its own page elsewhere on the site (e.g. the Resume Builder)
  | "browser" // runs entirely in the visitor's browser
  | "ai"; // calls the server's AI service

export type ToolAccess = "FREE" | "PREMIUM";

export interface CategoryDefaults {
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ToolDefaults {
  slug: string;
  name: string;
  /** One line for the card (≤ 140 characters). */
  description: string;
  category: string;
  /** Icon name from components/tools/ToolIcon.tsx. */
  icon: string;
  kind: ToolKind;
  /** For "page" tools: where the tool lives. */
  href?: string;
  /** The working interface exists in the code. */
  ready: boolean;
  defaultEnabled?: boolean;
  access?: ToolAccess;
  intro?: string;
  instructions?: string[];
  features?: string[];
  faqs?: { q: string; a: string }[];
  /** Words used to find related Buraaq Times stories. */
  keywords?: string[];
  /** When it first went live (YYYY-MM-DD), for "Recently added" before an admin switches it on. */
  launched?: string;
  ai?: { model?: string; visitorDailyLimit: number; readerDailyLimit: number; creditCost: number };
}

export const TOOL_CATEGORIES: CategoryDefaults[] = [
  { slug: "ai", name: "Write with AI", description: "Resumes, cover letters, posts and rewrites. The AI drafts, you check and edit.", sortOrder: 1 },
  { slug: "pdf", name: "PDFs and documents", description: "Merge, split, compress and convert PDFs without uploading them anywhere.", sortOrder: 2 },
  { slug: "calculators", name: "Calculate and convert", description: "Marks, grades, salary, loans, discounts and units, worked out instantly.", sortOrder: 3 },
  { slug: "education", name: "Study and careers", description: "Quizzes, interview practice, jobs and scholarships.", sortOrder: 4 },
  { slug: "news", name: "Follow the news", description: "Summaries, fact-checks and audio for the stories you read.", sortOrder: 5 },
];

const AI_DEFAULTS = { visitorDailyLimit: 5, readerDailyLimit: 20, creditCost: 1 };

export const TOOL_CATALOG: ToolDefaults[] = [
  // ---- Built -------------------------------------------------------------
  {
    slug: "resume-builder",
    name: "AI Resume Builder",
    description: "Turn rough notes about your work and studies into a clean, professional resume and download it as a PDF.",
    category: "ai",
    icon: "FileText",
    kind: "page",
    href: "/tools/resume-builder",
    ready: true,
    defaultEnabled: true,
    launched: "2026-10-01",
    keywords: ["resume", "cv", "job", "career", "interview"],
    intro: "Write what you've done in your own words. The AI turns it into clear bullet points without inventing anything, and you download a ready-to-send PDF.",
    instructions: [
      "Fill in your details, experience, education and skills in your own words.",
      "Press Create resume and let the AI write clear bullet points.",
      "Pick one of the five designs and a colour.",
      "Download the PDF.",
    ],
    features: ["Five resume designs", "PDF download", "Draft saved in your browser", "Free to use"],
    faqs: [
      { q: "Is it free?", a: "Yes. The Resume Builder is free to use." },
      { q: "Does the AI make things up?", a: "No. It rewrites what you typed into clear bullet points and is told not to add anything you didn't write." },
    ],
  },

  // ---- Planned: AI tools ---------------------------------------------------
  { slug: "ai-writing-assistant", name: "AI Writing Assistant", description: "Improve, shorten, expand or change the tone of any text.", category: "ai", icon: "PenLine", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-cover-letter", name: "AI Cover Letter Generator", description: "Write a cover letter that matches your resume and the job.", category: "ai", icon: "Mail", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "interview-preparation", name: "AI Interview Preparation", description: "Practise likely interview questions for a role and get feedback on your answers.", category: "education", icon: "MessagesSquare", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "article-summarizer", name: "Article Summarizer", description: "Get the key points of a long article or news story in seconds.", category: "news", icon: "Newspaper", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-social-media-content", name: "AI Social Media Content", description: "Draft posts and captions for Facebook, Instagram, X and LinkedIn.", category: "ai", icon: "Share2", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-study-assistant", name: "AI Study Assistant", description: "Explain a topic, make notes and practise with questions.", category: "education", icon: "GraduationCap", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-pdf-assistant", name: "AI PDF Assistant", description: "Ask questions about a PDF and get answers from its text.", category: "pdf", icon: "FileQuestion", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-research-assistant", name: "AI Research Assistant", description: "Research a topic with sources from Google Search.", category: "ai", icon: "Search", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "resume-analyzer", name: "Resume Analyzer", description: "Score your resume and get specific ways to improve it.", category: "education", icon: "ScanSearch", kind: "ai", ready: false, access: "PREMIUM", ai: AI_DEFAULTS },
  { slug: "fact-check", name: "Fact-Check Assistant", description: "Check a claim against reliable sources found on Google.", category: "news", icon: "ShieldCheck", kind: "ai", ready: false, ai: AI_DEFAULTS },

  // ---- Planned: PDF tools (run in the browser) -------------------------------
  { slug: "merge-pdf", name: "Merge PDF", description: "Combine several PDFs into one file, in the order you choose.", category: "pdf", icon: "Combine", kind: "browser", ready: false },
  { slug: "split-pdf", name: "Split PDF", description: "Split a PDF into separate files by page ranges.", category: "pdf", icon: "Scissors", kind: "browser", ready: false },
  { slug: "compress-pdf", name: "Compress PDF", description: "Make a PDF smaller so it's easier to email and upload.", category: "pdf", icon: "Minimize2", kind: "browser", ready: false },
  { slug: "image-to-pdf", name: "Image to PDF", description: "Turn photos and scans into a single PDF.", category: "pdf", icon: "ImagePlus", kind: "browser", ready: false },
  { slug: "pdf-to-images", name: "PDF to Images", description: "Save each page of a PDF as an image.", category: "pdf", icon: "Images", kind: "browser", ready: false },
  { slug: "rotate-pdf", name: "Rotate PDF", description: "Turn pages that are sideways or upside down.", category: "pdf", icon: "RotateCw", kind: "browser", ready: false },
  { slug: "extract-pdf-pages", name: "Extract PDF Pages", description: "Pull out the pages you need into a new PDF.", category: "pdf", icon: "FileOutput", kind: "browser", ready: false },

  // ---- Planned: calculators and converters (browser) ---------------------------
  { slug: "age-calculator", name: "Age Calculator", description: "Your exact age in years, months and days, and days to your next birthday.", category: "calculators", icon: "Cake", kind: "browser", ready: false },
  { slug: "percentage-calculator", name: "Percentage Calculator", description: "Percent of a number, percentage change and marks percentage.", category: "calculators", icon: "Percent", kind: "browser", ready: false },
  { slug: "gpa-calculator", name: "GPA Calculator", description: "Semester GPA from your grades and credit hours.", category: "calculators", icon: "Calculator", kind: "browser", ready: false },
  { slug: "cgpa-calculator", name: "CGPA Calculator", description: "Cumulative GPA across semesters.", category: "calculators", icon: "Calculator", kind: "browser", ready: false },
  { slug: "discount-calculator", name: "Discount Calculator", description: "Sale price and savings after a discount.", category: "calculators", icon: "Tag", kind: "browser", ready: false },
  { slug: "salary-calculator", name: "Salary Calculator", description: "Take-home pay after income tax in Pakistan.", category: "calculators", icon: "Wallet", kind: "browser", ready: false },
  { slug: "loan-calculator", name: "Loan Installment Calculator", description: "Monthly installment, total interest and repayment schedule.", category: "calculators", icon: "Landmark", kind: "browser", ready: false },
  { slug: "profit-loss-calculator", name: "Profit and Loss Calculator", description: "Profit or loss, margin and markup from cost and selling price.", category: "calculators", icon: "TrendingUp", kind: "browser", ready: false },
  { slug: "currency-converter", name: "Currency Converter", description: "Convert Pakistani rupees and world currencies at daily rates.", category: "calculators", icon: "Coins", kind: "browser", ready: false },
  { slug: "length-converter", name: "Length Converter", description: "Metres, feet, inches, kilometres, miles and more.", category: "calculators", icon: "Ruler", kind: "browser", ready: false },
  { slug: "weight-converter", name: "Weight Converter", description: "Kilograms, pounds, grams, ounces, tola and more.", category: "calculators", icon: "Weight", kind: "browser", ready: false },
  { slug: "temperature-converter", name: "Temperature Converter", description: "Celsius, Fahrenheit and Kelvin.", category: "calculators", icon: "Thermometer", kind: "browser", ready: false },
  { slug: "data-storage-converter", name: "Data Storage Converter", description: "Bytes, KB, MB, GB and TB.", category: "calculators", icon: "HardDrive", kind: "browser", ready: false },

  // ---- Planned: education, career, news --------------------------------------
  { slug: "jobs", name: "Jobs Finder", description: "Current job openings in Pakistan, checked by our editors.", category: "education", icon: "Briefcase", kind: "browser", ready: false },
  { slug: "scholarships", name: "Scholarships Finder", description: "Scholarships for Pakistani students, with deadlines and links.", category: "education", icon: "Award", kind: "browser", ready: false },
  { slug: "current-affairs-quiz", name: "Daily Current Affairs Quiz", description: "Ten questions on this week's news, every day.", category: "education", icon: "CalendarCheck", kind: "browser", ready: false },
  { slug: "general-knowledge-quiz", name: "General Knowledge Quiz", description: "Test your general knowledge, from Pakistan to the world.", category: "education", icon: "Brain", kind: "browser", ready: false },
  { slug: "my-news", name: "Personalized News Feed", description: "Follow the topics you care about and see their latest stories.", category: "news", icon: "Rss", kind: "browser", ready: false },
  { slug: "article-to-audio", name: "Article to Audio", description: "Listen to any Buraaq Times story.", category: "news", icon: "Headphones", kind: "browser", ready: false },
  { slug: "statistics", name: "Statistics Portal", description: "Interactive charts of Pakistan's key numbers.", category: "news", icon: "BarChart3", kind: "browser", ready: false },
];

export const findDefaults = (slug: string) => TOOL_CATALOG.find((t) => t.slug === slug) ?? null;
export const findCategoryDefaults = (slug: string) => TOOL_CATEGORIES.find((c) => c.slug === slug) ?? null;

/** Fewer live tools than this → the directory isn't indexed or listed in the sitemap yet. */
export const MIN_TOOLS_TO_INDEX = 3;
