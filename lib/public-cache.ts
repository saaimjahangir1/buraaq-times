import { revalidatePath } from "next/cache";

/**
 * Public pages (home, lists, stories) are served from the cache and refreshed
 * every minute. Call this after a post is published, edited or removed so the
 * change shows on the site straight away instead of within the minute.
 */
export function refreshPublicSite() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Outside a request (scripts, tests): nothing is cached there anyway.
  }
}

/** Refresh one story page (after a comment on it is approved, hidden or deleted). */
export function refreshStory(type: string, slug: string) {
  try {
    revalidatePath(`/${type === "news" ? "news" : "articles"}/${slug}`);
  } catch {
    // Outside a request: nothing to refresh.
  }
}
