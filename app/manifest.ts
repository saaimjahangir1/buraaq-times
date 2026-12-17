import type { MetadataRoute } from "next";

// Lets readers install Buraaq Times as an app (needed on iPhone/iPad for
// notifications: Share → Add to Home Screen).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Buraaq Times",
    short_name: "Buraaq Times",
    description: "Breaking news and in-depth articles from Pakistan and the world.",
    start_url: "/?utm_source=homescreen",
    scope: "/",
    display: "standalone",
    background_color: "#060C18",
    theme_color: "#102548",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
