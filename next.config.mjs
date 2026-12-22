/** @type {import('next').NextConfig} */

// Security headers on every page and API response.
const securityHeaders = [
  // Only this site may show its pages in a frame (stops click-jacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Limits what the browser may do, without touching scripts, styles or images
  // (Google Analytics, AdSense and the site's own scripts keep working).
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  // Browsers must not guess a file's type (an uploaded "image" can't run as a script).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites only see the domain a visitor came from, not the full address.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site never needs the camera, microphone, location or payment APIs.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // HTTPS only, for a year (browsers ignore this over plain HTTP).
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig = {
  // No "X-Powered-By: Next.js" header (don't advertise the framework/version).
  poweredByHeader: false,
  // Never publish browser source maps (they'd expose the original source code).
  productionBrowserSourceMaps: false,
  async redirects() {
    return [
      // The brief's name for the Resume Builder; the tool keeps its original address.
      { source: "/tools/ai-resume-builder", destination: "/tools/resume-builder", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Logo, icons and fonts in /public: cache for a week (they rarely change),
      // and keep using the old copy for a day while a new one is fetched.
      {
        // (The pattern form from the Next.js docs. Next keeps its own longer
        // caching for its /_next/static files whatever is set here.)
        source: "/:all*(png|jpg|jpeg|webp|svg|ico|woff|woff2|ttf)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      // The PDF reader used by the PDF tools (scripts/copy-pdfjs.mjs).
      { source: "/pdfjs/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
      // Signed-in API answers must never be stored by browsers or proxies.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
    ];
  },
  experimental: {
    serverComponentsExternalPackages: ["satori"],
    // Vercel only copies the files it can see the code using into each
    // serverless function. These three are opened at runtime by name, so they
    // must be listed — otherwise "Generate branded images" fails with a 500 on
    // Vercel while still working on the VPS.
    //  - hb.wasm: satori's text-shaping engine (harfbuzzjs) loads it from disk
    //  - the font and logo: read from /public by lib/image-processing.ts
    outputFileTracingIncludes: {
      "/api/cms/branded-image": [
        "./node_modules/harfbuzzjs/hb.wasm",
        "./public/fonts/PlusJakartaSans-ExtraBold.ttf",
        "./public/brand-mark.png",
      ],
    },
  },
  images: {
    // Picture resizing (smaller WebP files sized to each screen):
    //  - On Vercel (buraaqtimes.com) it's done by Vercel's own image service,
    //    which runs on Vercel's servers, not in this app's Next.js code, so the
    //    Next 14 image-optimizer security holes don't apply there.
    //  - On the VPS it stays off, because there the optimizer would be Next
    //    14's own code. Turn it on everywhere after the Next.js 16 upgrade.
    // VERCEL is set automatically during Vercel builds.
    unoptimized: !process.env.VERCEL,
    formats: ["image/webp"],
    // Story pictures keep their address when replaced only rarely; a week of
    // caching for resized copies keeps pages fast without serving stale art for long.
    minimumCacheTTL: 604800,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
};

export default nextConfig;
