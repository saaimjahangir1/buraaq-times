// Google AdSense configuration.
//
// The Buraaq Times publisher ID is built in, so /ads.txt, the
// "google-adsense-account" verification tag and the AdSense code are always on
// the site, even if no environment variable is set. Google needs all three to
// verify the site and review it for approval.
//
// Optional environment variables (Vercel; redeploy after changing them):
//   NEXT_PUBLIC_ADSENSE_CLIENT          ca-pub-…  overrides the built-in ID
//   NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE  ad unit ID for the unit inside articles
//   NEXT_PUBLIC_ADSENSE_SLOT_END_ARTICLE ad unit ID for the unit after articles
//
// Google only serves ads on sites it has approved (buraaqtimes.com), so the
// code does nothing on the VPS's bare IP address.

const BURAAQ_ADSENSE_CLIENT = "ca-pub-8076448881554498";

const raw = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "").trim();

/** "ca-pub-…": the environment value if it's well formed, otherwise the built-in ID. */
export const ADSENSE_CLIENT = /^ca-pub-\d{10,20}$/.test(raw) ? raw : BURAAQ_ADSENSE_CLIENT;

/** "pub-…" — the form ads.txt uses. */
export const ADSENSE_PUBLISHER_ID = ADSENSE_CLIENT ? ADSENSE_CLIENT.replace(/^ca-/, "") : "";

const slot = (v: string | undefined) => (v && /^\d{6,20}$/.test(v.trim()) ? v.trim() : "");

export const AD_SLOTS = {
  inArticle: slot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE),
  endArticle: slot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_END_ARTICLE),
};

/** Google's fixed certification-authority ID for ads.txt. */
export const GOOGLE_ADS_TXT_CERT_ID = "f08c47fec0942fa0";
