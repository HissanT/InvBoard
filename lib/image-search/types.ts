import type { ImageSearchResponse, ImageSearchResult } from "@/types/board";

export interface ImageSearchRequest {
  characterName: string;
  showTitle: string;
  yearEra?: string;
  actorName?: string;
  blockedKeywords: string[];
}

export interface ImageSearchProvider {
  name: ImageSearchResponse["provider"];
  search: (request: ImageSearchRequest, query: string) => Promise<ImageSearchResult[]>;
}
