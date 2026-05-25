import type { ImageSearchProvider, ImageSearchRequest } from "@/lib/image-search/types";
import { analyzeImageResult } from "@/lib/image-search/safety";
import { toDomain } from "@/lib/utils";

interface GoogleItem {
  title?: string;
  link?: string;
  snippet?: string;
  image?: {
    thumbnailLink?: string;
    contextLink?: string;
  };
  displayLink?: string;
}

export function getGoogleCseProvider(): ImageSearchProvider | null {
  const apiKey = process.env.GOOGLE_API_KEY;
  const cx = process.env.GOOGLE_CSE_ID;
  if (!apiKey || !cx) {
    return null;
  }

  return {
    name: "google-cse",
    async search(request: ImageSearchRequest, query: string) {
      const url = new URL("https://www.googleapis.com/customsearch/v1");
      url.searchParams.set("key", apiKey);
      url.searchParams.set("cx", cx);
      url.searchParams.set("q", query);
      url.searchParams.set("searchType", "image");
      url.searchParams.set("safe", "active");
      url.searchParams.set("num", "8");

      const response = await fetch(url, { next: { revalidate: 0 } });
      if (!response.ok) {
        throw new Error(`Google Custom Search returned ${response.status}.`);
      }
      const payload = (await response.json()) as { items?: GoogleItem[] };

      return (payload.items ?? []).map((item) => {
        const sourceUrl = item.image?.contextLink || item.link || "";
        return analyzeImageResult(
          {
            title: item.title ?? "Untitled image",
            thumbnailUrl: item.image?.thumbnailLink ?? item.link ?? "",
            imageUrl: item.link ?? item.image?.thumbnailLink ?? "",
            sourceUrl,
            sourceDomain: item.displayLink || toDomain(sourceUrl),
            snippet: item.snippet ?? ""
          },
          request
        );
      });
    }
  };
}
