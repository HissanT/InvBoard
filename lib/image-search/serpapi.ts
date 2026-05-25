import type { ImageSearchProvider, ImageSearchRequest } from "@/lib/image-search/types";
import { analyzeImageResult } from "@/lib/image-search/safety";
import { toDomain } from "@/lib/utils";

interface SerpImage {
  title?: string;
  thumbnail?: string;
  original?: string;
  source?: string;
  link?: string;
}

export function getSerpApiProvider(): ImageSearchProvider | null {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    return null;
  }

  return {
    name: "serpapi",
    async search(request: ImageSearchRequest, query: string) {
      const url = new URL("https://serpapi.com/search.json");
      url.searchParams.set("engine", "google_images");
      url.searchParams.set("api_key", apiKey);
      url.searchParams.set("q", query);
      url.searchParams.set("safe", "active");

      const response = await fetch(url, { next: { revalidate: 0 } });
      if (!response.ok) {
        throw new Error(`SerpAPI returned ${response.status}.`);
      }
      const payload = (await response.json()) as { images_results?: SerpImage[] };

      return (payload.images_results ?? []).slice(0, 8).map((item) => {
        const sourceUrl = item.link || item.original || "";
        return analyzeImageResult(
          {
            title: item.title ?? "Untitled image",
            thumbnailUrl: item.thumbnail ?? item.original ?? "",
            imageUrl: item.original ?? item.thumbnail ?? "",
            sourceUrl,
            sourceDomain: item.source || toDomain(sourceUrl),
            snippet: item.title ?? ""
          },
          request
        );
      });
    }
  };
}
