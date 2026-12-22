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

  // ---- AI tools (those with `ready: false` are planned) ---------------------------------------------------
  // Costs money to run, so it stays off until an admin switches it on in CMS → Tools.
  {
    slug: "ai-writing-assistant",
    name: "AI Writing Assistant",
    description: "Improve, shorten, expand or change the tone of any text.",
    category: "ai",
    icon: "PenLine",
    kind: "ai",
    ready: true,
    launched: "2026-12-22",
    keywords: ["writing", "english", "essay", "email", "language"],
    intro: "Paste your text and choose what it needs: fewer mistakes, fewer words, or a different tone. Your version and the edited one sit side by side.",
    instructions: [
      "Paste or write your text.",
      "Choose what to do: improve, fix mistakes, shorten, expand or change the tone.",
      "Read the edited version next to yours. Tick Show changes to see each word that changed.",
      "Copy it, or keep editing from there.",
    ],
    features: ["English, Urdu, Roman Urdu and other languages", "Shows exactly what changed", "Five tones, from formal to simple", "Told never to add facts you didn't write"],
    faqs: [
      { q: "Is it free?", a: "Yes, with a limit on how many times you can use it each day. The count starts again at midnight, Pakistan time." },
      { q: "Do you keep my text?", a: "No. It's sent to Google's Gemini AI to be edited and isn't saved by Buraaq Times. Leave out passwords, ID card numbers and bank details, as you should with any online tool." },
      { q: "Can I use it for my assignment?", a: "Fixing your own writing is usually fine, but rules differ. Check what your school or university allows, and make sure the ideas are yours." },
      { q: "Can I trust the result?", a: "Read it before you use it. AI can change a meaning or miss a mistake, so check names, numbers and dates." },
    ],
    ai: AI_DEFAULTS,
  },
  { slug: "ai-cover-letter", name: "AI Cover Letter Generator", description: "Write a cover letter that matches your resume and the job.", category: "ai", icon: "Mail", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "interview-preparation", name: "AI Interview Preparation", description: "Practise likely interview questions for a role and get feedback on your answers.", category: "education", icon: "MessagesSquare", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "article-summarizer", name: "Article Summarizer", description: "Get the key points of a long article or news story in seconds.", category: "news", icon: "Newspaper", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-social-media-content", name: "AI Social Media Content", description: "Draft posts and captions for Facebook, Instagram, X and LinkedIn.", category: "ai", icon: "Share2", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-study-assistant", name: "AI Study Assistant", description: "Explain a topic, make notes and practise with questions.", category: "education", icon: "GraduationCap", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-pdf-assistant", name: "AI PDF Assistant", description: "Ask questions about a PDF and get answers from its text.", category: "pdf", icon: "FileQuestion", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "ai-research-assistant", name: "AI Research Assistant", description: "Research a topic with sources from Google Search.", category: "ai", icon: "Search", kind: "ai", ready: false, ai: AI_DEFAULTS },
  { slug: "resume-analyzer", name: "Resume Analyzer", description: "Score your resume and get specific ways to improve it.", category: "education", icon: "ScanSearch", kind: "ai", ready: false, access: "PREMIUM", ai: AI_DEFAULTS },
  { slug: "fact-check", name: "Fact-Check Assistant", description: "Check a claim against reliable sources found on Google.", category: "news", icon: "ShieldCheck", kind: "ai", ready: false, ai: AI_DEFAULTS },

  // ---- PDF tools (run in the browser) -------------------------------
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    description: "Combine several PDFs into one file, in the order you choose.",
    category: "pdf",
    icon: "Combine",
    kind: "browser",
    ready: true,
    defaultEnabled: true,
    launched: "2026-12-22",
    keywords: ["pdf", "document", "documents", "application", "admission"],
    intro: "Put several PDFs together into one file. Add them, drag them into order and download the result.",
    instructions: [
      "Choose or drop two or more PDFs.",
      "Drag a file by its handle, or use the arrows, to change the order.",
      "Name the new file and press Merge into one PDF.",
      "Download it.",
    ],
    features: ["As many files as your device can handle, up to 300 MB together", "Drag to reorder, on phones too", "Pages keep their quality, size and links", "Files stay on your device"],
    faqs: [
      { q: "Is my file uploaded anywhere?", a: "No. Your browser does all the work on your own phone or computer, and nothing is sent to Buraaq Times. The tool even keeps working if your internet drops after the page has loaded and opened a file." },
      { q: "Does merging lower the quality?", a: "No. Pages are copied exactly as they are." },
      { q: "What happens to signed PDFs?", a: "The pages look the same, but a digital signature only covers the original file, so it no longer counts in the merged copy. Send the original when a signature matters." },
      { q: "Can I use a PDF that has a password?", a: "Not yet. Save a copy without the password first, then use that copy." },
    ],
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    description: "Split a PDF into separate files by page ranges.",
    category: "pdf",
    icon: "Scissors",
    kind: "browser",
    ready: true,
    defaultEnabled: true,
    launched: "2026-12-22",
    keywords: ["pdf", "document", "documents", "application", "admission"],
    intro: "Turn one PDF into several: by page ranges, every few pages, or one file for each page.",
    instructions: [
      "Choose or drop a PDF.",
      "Pick how to split it. For ranges, type them with commas, such as 1-3, 4-10.",
      "Check the page pictures: each one shows which file it goes into.",
      "Press Split the PDF and download the ZIP, or each file on its own.",
    ],
    features: ["By ranges, every few pages, or page by page", "See which page goes where before you split", "One ZIP, or separate downloads", "Files stay on your device"],
    faqs: [
      { q: "Is my file uploaded anywhere?", a: "No. Your browser does all the work on your own phone or computer, and nothing is sent to Buraaq Times. The tool even keeps working if your internet drops after the page has loaded and opened a file." },
      { q: "What does “8-” mean?", a: "From page 8 to the end. You can also write “-3” for the first three pages." },
      { q: "How do I open the ZIP file?", a: "On Windows, right-click it and choose Extract All. On a phone, tap it in your Files app. You can also open “Download one by one” to skip the ZIP." },
      { q: "Can I use a PDF that has a password?", a: "Not yet. Save a copy without the password first, then use that copy." },
    ],
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    description: "Make a PDF smaller so it's easier to email and upload.",
    category: "pdf",
    icon: "Minimize2",
    kind: "browser",
    ready: true,
    defaultEnabled: true,
    launched: "2026-12-22",
    keywords: ["pdf", "document", "documents", "application", "admission", "email"],
    intro: "Make a PDF small enough for an email or an online form. Pictures inside it are shrunk, while text stays sharp and searchable.",
    instructions: [
      "Choose or drop a PDF.",
      "Pick how small you want it.",
      "Press Compress the PDF and see how much you saved.",
      "Still too big and it's a scan? Tick Turn each page into a picture and try again.",
    ],
    features: ["Three sizes to choose from", "Text stays sharp, and you can still select it", "Shows the size before and after", "Files stay on your device"],
    faqs: [
      { q: "Is my file uploaded anywhere?", a: "No. Your browser does all the work on your own phone or computer, and nothing is sent to Buraaq Times. The tool even keeps working if your internet drops after the page has loaded and opened a file." },
      { q: "Why didn't my PDF get much smaller?", a: "Most of a PDF's size is its pictures. If yours is mainly text, there's little left to remove, and the tool gives you your original back instead of a worse copy." },
      { q: "A form says my file must be under 2 MB. What should I do?", a: "Try Smallest first. If it's still too big, tick Turn each page into a picture, or send only the pages they need with Extract PDF Pages." },
      { q: "Can I use a PDF that has a password?", a: "Not yet. Save a copy without the password first, then use that copy." },
    ],
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    description: "Turn photos and scans into a single PDF.",
    category: "pdf",
    icon: "ImagePlus",
    kind: "browser",
    ready: true,
    defaultEnabled: true,
    launched: "2026-12-22",
    keywords: ["pdf", "document", "documents", "application", "admission", "scan"],
    intro: "Turn photos of documents, certificates or notes into one neat PDF, one picture on each page.",
    instructions: [
      "Choose or drop your pictures.",
      "Use the arrows to put them in order.",
      "Pick a page size and a border.",
      "Press Make the PDF and download it.",
    ],
    features: ["JPG, PNG and WebP pictures", "A4, Letter, or the same shape as the picture", "Photos from phones come out the right way up", "Pictures stay on your device"],
    faqs: [
      { q: "Is my file uploaded anywhere?", a: "No. Your browser does all the work on your own phone or computer, and nothing is sent to Buraaq Times. The tool even keeps working if your internet drops after the page has loaded and opened a file." },
      { q: "Can I use iPhone photos (HEIC)?", a: "Yes, if you open this page in Safari. Other browsers can't read HEIC, so save the photo as JPG first." },
      { q: "The PDF is too big for a form. What can I do?", a: "Run it through Compress PDF. PDFs made from photos usually shrink a lot." },
    ],
  },
  {
    slug: "pdf-to-images",
    name: "PDF to Images",
    description: "Save each page of a PDF as an image.",
    category: "pdf",
    icon: "Images",
    kind: "browser",
    ready: true,
    defaultEnabled: true,
    launched: "2026-12-22",
    keywords: ["pdf", "document", "documents", "application", "admission", "whatsapp"],
    intro: "Turn PDF pages into JPG or PNG pictures, for WhatsApp, a presentation or a form that only takes images.",
    instructions: [
      "Choose or drop a PDF.",
      "Every page is chosen at first. Tap the ones you don't need.",
      "Pick JPG or PNG and how much detail you want.",
      "Save, then download the ZIP or each picture on its own.",
    ],
    features: ["JPG or PNG", "Detail for screens or for printing", "All pages, or only the ones you choose", "Files stay on your device"],
    faqs: [
      { q: "Is my file uploaded anywhere?", a: "No. Your browser does all the work on your own phone or computer, and nothing is sent to Buraaq Times. The tool even keeps working if your internet drops after the page has loaded and opened a file." },
      { q: "JPG or PNG?", a: "JPG is smaller and fine for most things. PNG keeps small text and drawings sharper, but the files are larger." },
      { q: "Can I use a PDF that has a password?", a: "Not yet. Save a copy without the password first, then use that copy." },
    ],
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    description: "Turn pages that are sideways or upside down.",
    category: "pdf",
    icon: "RotateCw",
    kind: "browser",
    ready: true,
    defaultEnabled: true,
    launched: "2026-12-22",
    keywords: ["pdf", "document", "documents", "application", "admission"],
    intro: "Fix scans that came out sideways or upside down. Turn single pages or the whole file, and it stays that way everywhere you open it.",
    instructions: [
      "Choose or drop a PDF.",
      "Tap a page to turn it, or use Left and Right to turn every page.",
      "Press Save the PDF and download it.",
    ],
    features: ["Turn one page or all of them", "See the result before you save", "No loss of quality", "Files stay on your device"],
    faqs: [
      { q: "Is my file uploaded anywhere?", a: "No. Your browser does all the work on your own phone or computer, and nothing is sent to Buraaq Times. The tool even keeps working if your internet drops after the page has loaded and opened a file." },
      { q: "Why does my PDF go back to sideways when I send it?", a: "Many PDF readers only turn the view on your screen. This tool saves the turn in the file, so the other person sees it the right way up." },
      { q: "Can I use a PDF that has a password?", a: "Not yet. Save a copy without the password first, then use that copy." },
    ],
  },
  {
    slug: "extract-pdf-pages",
    name: "Extract PDF Pages",
    description: "Pull out the pages you need into a new PDF.",
    category: "pdf",
    icon: "FileOutput",
    kind: "browser",
    ready: true,
    defaultEnabled: true,
    launched: "2026-12-22",
    keywords: ["pdf", "document", "documents", "application", "admission"],
    intro: "Keep only the pages you need. Tap them, or type their numbers, and save them as a new PDF.",
    instructions: [
      "Choose or drop a PDF.",
      "Tap the pages you want, or type them, such as 1-3, 5.",
      "Press Save these pages and download the new PDF.",
    ],
    features: ["Tap pages or type their numbers", "Hold Shift to pick a run of pages on a computer", "Your original file isn't changed", "Files stay on your device"],
    faqs: [
      { q: "Is my file uploaded anywhere?", a: "No. Your browser does all the work on your own phone or computer, and nothing is sent to Buraaq Times. The tool even keeps working if your internet drops after the page has loaded and opened a file." },
      { q: "How do I delete a page from a PDF?", a: "Press All, then tap the page you don't want so it's no longer marked, and save." },
      { q: "What's the difference from Split PDF?", a: "Extract makes one new PDF from the pages you choose. Split makes several files at once." },
      { q: "Can I use a PDF that has a password?", a: "Not yet. Save a copy without the password first, then use that copy." },
    ],
  },

  // ---- Calculators and converters (browser) ---------------------------
  { slug: "age-calculator", name: "Age Calculator", description: "Your exact age in years, months and days, and days to your next birthday.", category: "calculators", icon: "Cake", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["age", "birthday", "date of birth", "admission", "eligibility"],
    intro: "Find your exact age in years, months and days on any date, and how long it is until your next birthday.",
    instructions: ["Pick your date of birth.", "Leave “Age on” as today, or change it to a deadline such as an admission or job cut-off date.", "Read your age and the countdown to your next birthday."],
    features: ["Exact years, months and days", "Age on any past or future date", "Days to your next birthday and the weekday it falls on", "Runs in your browser; nothing is sent anywhere"],
    faqs: [{ q: "Can I check my age on a specific date for an application?", a: "Yes. Change “Age on” to the cut-off date in the advertisement, for example 31 December, and the calculator shows your age on that day." }, { q: "What happens if I was born on 29 February?", a: "In years without 29 February, your birthday is counted on 28 February." }, { q: "Is my date of birth saved?", a: "No. The calculation happens on your device and nothing is stored or sent to us." }],
  },
  { slug: "percentage-calculator", name: "Percentage Calculator", description: "Percent of a number, percentage change and marks percentage.", category: "calculators", icon: "Percent", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["percentage", "marks", "result", "board", "exam"],
    intro: "Turn marks into a percentage, find a percent of any number, or work out how much something went up or down.",
    instructions: ["Choose what you want to work out.", "Type the two numbers.", "The answer updates as you type."],
    features: ["Marks to percentage, with marks needed for 60% and 80%", "Percent of a number, plus adding or taking it off", "Percentage increase or decrease between two values"],
    faqs: [{ q: "How do I calculate my marks percentage?", a: "Divide the marks you got by the total marks and multiply by 100. For 845 out of 1100: 845 ÷ 1100 × 100 = 76.82%." }, { q: "How is percentage increase worked out?", a: "Take the new value minus the old value, divide by the old value and multiply by 100. From 40,000 to 46,000 is a 15% increase." }],
  },
  { slug: "gpa-calculator", name: "GPA Calculator", description: "Semester GPA from your grades and credit hours.", category: "calculators", icon: "Calculator", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["gpa", "university", "semester", "grades", "hec"],
    intro: "Work out your semester GPA from your courses, credit hours and grades on the 4.00 scale used by Pakistani universities.",
    instructions: ["Add each course with its credit hours.", "Pick the letter grade, or switch to grade points and type them from your result card.", "Your GPA updates as you go. Your list stays in this browser for next time."],
    features: ["HEC 4.00 grade scale built in", "Type your own grade points if your university differs", "Add or remove as many courses as you need", "Remembers your list on this device"],
    faqs: [{ q: "How is GPA calculated?", a: "Multiply each course's grade points by its credit hours, add them up, and divide by the total credit hours. A 3-credit A (4.00) and a 2-credit B (3.00) give (12 + 6) ÷ 5 = 3.60." }, { q: "My university gives different points for B+ or C+. What should I do?", a: "Switch to “Grade points” and type the points printed on your result card. The calculation is the same." }, { q: "Is my data saved?", a: "Only in your own browser, so you can come back to it. Nothing is sent to Buraaq Times." }],
  },
  { slug: "cgpa-calculator", name: "CGPA Calculator", description: "Cumulative GPA across semesters.", category: "calculators", icon: "Calculator", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["cgpa", "gpa", "university", "semester", "degree"],
    intro: "Combine your semester GPAs into your CGPA, and see what GPA you need next semester to reach a target.",
    instructions: ["Enter each semester's GPA and credit hours.", "Your CGPA updates as you type.", "Optionally, enter the CGPA you're aiming for and next semester's credit hours to see the GPA you need."],
    features: ["Weighted by credit hours, the way universities calculate it", "Target planner for next semester", "Remembers your semesters on this device"],
    faqs: [{ q: "Why isn't CGPA just the average of my GPAs?", a: "Semesters with more credit hours count for more. CGPA is the total quality points divided by the total credit hours, so an 18-credit semester weighs more than a 12-credit one." }, { q: "Can I raise my CGPA to a target in one semester?", a: "The planner tells you the GPA you'd need. If it's above 4.00, the target isn't reachable in one semester and you'll need to spread it over more." }],
  },
  { slug: "discount-calculator", name: "Discount Calculator", description: "Sale price and savings after a discount.", category: "calculators", icon: "Tag", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["discount", "sale", "shopping", "price", "offer"],
    intro: "See the price you'll actually pay after a sale discount, including “extra 10% off” offers on top.",
    instructions: ["Enter the original price.", "Enter the discount as a percent or in rupees.", "Add an extra discount if the shop offers one on sale prices."],
    features: ["Percent or rupee discounts", "Extra discounts on already reduced prices", "Shows the real total discount"],
    faqs: [{ q: "Is 50% off plus an extra 20% the same as 70% off?", a: "No. The extra 20% comes off the already reduced price, so it's 60% off in total. On Rs 10,000 you'd pay Rs 4,000, not Rs 3,000." }],
  },
  { slug: "salary-calculator", name: "Salary Calculator", description: "Take-home pay after income tax in Pakistan.", category: "calculators", icon: "Wallet", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["salary", "tax", "budget", "fbr", "income tax"],
    intro: "Find your income tax and take-home pay under the 2026-27 tax rates for salaried people in Pakistan.",
    instructions: ["Choose monthly or yearly.", "Enter your taxable salary.", "See your monthly tax, take-home pay and which tax bracket you're in."],
    features: ["Tax rates from the Finance Act 2026 (tax year 2027)", "Monthly and yearly figures", "Shows your tax bracket and the share of salary paid as tax"],
    faqs: [{ q: "What are the income tax rates for salaried people in 2026-27?", a: "No tax up to Rs 600,000 a year (Rs 50,000 a month). After that the rate rises through 1%, 11%, 20%, 25%, 29% and 32% to 35% on income above Rs 7 million a year. The 9% surcharge on income above Rs 10 million was removed in this budget." }, { q: "Why is my payslip deduction different?", a: "Your employer may account for tax credits, Zakat, earlier advance tax or a mid-year salary change. Use this as an estimate and check with your employer or a tax adviser." }, { q: "When do these rates apply?", a: "From 1 July 2026 to 30 June 2027." }],
  },
  { slug: "loan-calculator", name: "Loan Installment Calculator", description: "Monthly installment, total interest and repayment schedule.", category: "calculators", icon: "Landmark", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["loan", "installment", "bank", "car", "house", "interest"],
    intro: "Work out the monthly installment on a car, house or personal loan, how much interest you'll pay, and how the balance falls each year.",
    instructions: ["Enter the loan amount.", "Enter the yearly interest rate.", "Enter how long you'll take to repay, in years or months."],
    features: ["Monthly installment on a reducing balance", "Total interest and total repayment", "Year-by-year schedule"],
    faqs: [{ q: "How is the monthly installment calculated?", a: "It uses the standard formula for a loan with a fixed rate on the reducing balance, the method most banks use for car and house loans." }, { q: "Does it include fees and insurance?", a: "No. Processing fees, insurance and changes in rate for KIBOR-linked loans aren't included, so your bank's quote may be a little different." }],
  },
  { slug: "profit-loss-calculator", name: "Profit and Loss Calculator", description: "Profit or loss, margin and markup from cost and selling price.", category: "calculators", icon: "TrendingUp", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["profit", "loss", "business", "price", "margin"],
    intro: "Enter what you paid and what you sell for to see your profit or loss, markup and margin.",
    instructions: ["Enter the cost price of one item.", "Enter the selling price of one item.", "Change the quantity if you're selling more than one."],
    features: ["Profit or loss in rupees", "Markup and margin side by side", "Totals for any quantity"],
    faqs: [{ q: "What's the difference between markup and margin?", a: "Markup is profit divided by the cost price; margin is profit divided by the selling price. Buying at Rs 800 and selling at Rs 1,000 is a 25% markup but a 20% margin." }],
  },
  { slug: "currency-converter", name: "Currency Converter", description: "Convert Pakistani rupees and world currencies at daily rates.", category: "calculators", icon: "Coins", kind: "browser", ready: false },
  { slug: "length-converter", name: "Length Converter", description: "Metres, feet, inches, kilometres, miles and more.", category: "calculators", icon: "Ruler", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["length", "height", "distance", "feet", "metres"],
    intro: "Convert between metres, feet, inches, kilometres, miles and other units of length.",
    instructions: ["Type a number.", "Choose the unit you have and the unit you want.", "Every other unit is listed underneath."],
    features: ["Metric and imperial units", "Swap the units with one tap", "All conversions at once"],
    faqs: [{ q: "How many feet are in a metre?", a: "One metre is about 3.28 feet, and one foot is exactly 0.3048 metres." }, { q: "What is a gaz?", a: "A gaz is the same as a yard: 3 feet, or 0.9144 metres." }],
  },
  { slug: "weight-converter", name: "Weight Converter", description: "Kilograms, pounds, grams, ounces, tola and more.", category: "calculators", icon: "Weight", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["weight", "gold", "tola", "kg", "pounds"],
    intro: "Convert between kilograms, pounds, grams and ounces, and the tola, masha, ratti, seer and maund used in Pakistan.",
    instructions: ["Type a number.", "Choose the unit you have and the unit you want.", "Every other unit is listed underneath."],
    features: ["Gold weights: tola, masha and ratti", "Market weights: seer and maund", "Metric and imperial units"],
    faqs: [{ q: "How many grams are in a tola?", a: "One tola is 11.6638 grams. Gold prices in Pakistan are usually quoted per tola and per 10 grams." }, { q: "How heavy is a maund?", a: "One maund (mann) is 40 seer, which is about 37.32 kilograms." }],
  },
  { slug: "temperature-converter", name: "Temperature Converter", description: "Celsius, Fahrenheit and Kelvin.", category: "calculators", icon: "Thermometer", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["temperature", "weather", "heat", "celsius", "fahrenheit"],
    intro: "Convert temperatures between Celsius, Fahrenheit and Kelvin.",
    instructions: ["Type a temperature (it can be below zero).", "Choose the scale you have and the one you want."],
    features: ["Celsius, Fahrenheit and Kelvin", "Handles temperatures below zero", "Swap the scales with one tap"],
    faqs: [{ q: "What is normal body temperature in Fahrenheit?", a: "About 98.6 °F, which is 37 °C." }, { q: "How do I convert Celsius to Fahrenheit?", a: "Multiply by 9, divide by 5 and add 32. So 40 °C is 104 °F." }],
  },
  { slug: "data-storage-converter", name: "Data Storage Converter", description: "Bytes, KB, MB, GB and TB.", category: "calculators", icon: "HardDrive", kind: "browser", ready: true,
    defaultEnabled: true,
    launched: "2026-11-30",
    keywords: ["storage", "data", "gb", "mb", "internet"],
    intro: "Convert between bytes, kilobytes, megabytes, gigabytes and terabytes, the way your computer counts or the way drive makers do.",
    instructions: ["Type a number.", "Choose the unit you have and the unit you want.", "Pick 1024 (how Windows and phones count) or 1000 (how drive makers count)."],
    features: ["Bits through petabytes", "1024 or 1000 bytes per kilobyte", "All units at once"],
    faqs: [{ q: "Why does my 64 GB USB show less space?", a: "The maker counts 1000 bytes in a kilobyte, but Windows counts 1024. The same storage shows as about 59.6 GB on your computer." }, { q: "How many MB are in a GB?", a: "1024 MB if you count the way computers do, or 1000 MB the way drive makers do." }],
  },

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
