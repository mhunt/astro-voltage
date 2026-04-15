import { getLiveStory, useStoryblokApi } from "@storyblok/astro";
import { getStoryblokVersion, RELATIONSHIP_FIELDS } from "~/lib/helpers";
import { resolveStoryRelations } from "~/lib/resolveStoryRelations";

export async function fetchStory(Astro, slug) {
  const sbApi = useStoryblokApi();
  const isPreviewMode =
    Astro.url.searchParams.has("_storyblok") ||
    Astro.url.hostname === "localhost";

  // Try live preview first
  try {
    let liveStory = await getLiveStory(Astro);
    if (liveStory) {
      console.log("📡 Got live story");

      // Resolve relations if in preview mode
      if (isPreviewMode) {
        liveStory = await resolveStoryRelations(liveStory, sbApi);
      }

      return liveStory;
    }
  } catch (err) {
    console.log("📡 No live story available");
  }

  // Fallback to API with relations
  try {
    const { data } = await sbApi.get(`cdn/stories/${slug}`, {
      resolve_relations: RELATIONSHIP_FIELDS.join(","),
      version: getStoryblokVersion(),
    });
    return data.story ?? null;
  } catch (err) {
    console.error(`[Storyblok] Failed to fetch slug "${slug}":`, err);
    return null;
  }
}
