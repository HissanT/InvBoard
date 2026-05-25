import type { ImageSearchResponse } from "@/types/board";
import type { ImageSearchRequest } from "@/lib/image-search/types";
import { buildSpoilerSafeQuery } from "@/lib/image-search/safety";
import { getGoogleCseProvider } from "@/lib/image-search/google-cse";
import { getSerpApiProvider } from "@/lib/image-search/serpapi";

export async function searchImages(request: ImageSearchRequest): Promise<ImageSearchResponse> {
  const query = buildSpoilerSafeQuery(request);
  const provider = getGoogleCseProvider() ?? getSerpApiProvider();
  const warning =
    "Image search results may contain spoilers. Automatic image verification is best-effort, not guaranteed. Only use approved/saved images if you want maximum spoiler safety.";

  if (!provider) {
    return {
      provider: "none",
      query,
      warning,
      results: [],
      message:
        "No image search provider is configured. Add GOOGLE_CSE_ID and GOOGLE_API_KEY, or SERPAPI_KEY, then restart the app."
    };
  }

  const results = await provider.search(request, query);
  return {
    provider: provider.name,
    query,
    warning,
    results
  };
}
