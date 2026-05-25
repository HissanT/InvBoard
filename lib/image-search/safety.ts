import type { ImageSearchResult, ImageSearchSafetyFlags } from "@/types/board";
import type { ImageSearchRequest } from "@/lib/image-search/types";
import { normalizeKeyword, toDomain } from "@/lib/utils";

const LOW_SPOILER_DOMAINS = [
  "netflix.com",
  "imdb.com",
  "thetvdb.com",
  "rottentomatoes.com",
  "metacritic.com",
  "justwatch.com"
];

const RISKY_DOMAINS = ["wiki", "fandom", "reddit", "youtube", "explained"];

export function buildSpoilerSafeQuery(request: ImageSearchRequest) {
  return [
    request.showTitle,
    request.characterName,
    request.yearEra,
    request.actorName,
    "character portrait"
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function analyzeImageResult(
  raw: Omit<ImageSearchResult, "safetyFlags" | "confidenceNotes" | "sourceDomain"> & {
    sourceDomain?: string;
  },
  request: ImageSearchRequest
): ImageSearchResult {
  const haystack = `${raw.title} ${raw.snippet} ${raw.sourceUrl}`.toLowerCase();
  const blockedTerms = request.blockedKeywords
    .map(normalizeKeyword)
    .filter((term) => term && haystack.includes(term));
  const missingTerms: string[] = [];

  for (const term of [request.characterName, request.showTitle, request.yearEra].filter(Boolean) as string[]) {
    if (!haystack.includes(term.toLowerCase())) {
      missingTerms.push(term);
    }
  }

  const sourceDomain = raw.sourceDomain || toDomain(raw.sourceUrl);
  const domainText = sourceDomain.toLowerCase();
  const sourcePreference: ImageSearchSafetyFlags["sourcePreference"] = LOW_SPOILER_DOMAINS.some((domain) =>
    domainText.includes(domain)
  )
    ? "official_or_low_spoiler"
    : RISKY_DOMAINS.some((domain) => domainText.includes(domain))
      ? "risky"
      : "neutral";

  const confidenceNotes = [
    request.yearEra && haystack.includes(request.yearEra.toLowerCase())
      ? `Mentions requested era/year ${request.yearEra}.`
      : request.yearEra
        ? `Does not clearly mention requested era/year ${request.yearEra}.`
        : "No requested era/year supplied.",
    blockedTerms.length > 0
      ? `Contains blocked term${blockedTerms.length > 1 ? "s" : ""}: ${blockedTerms.join(", ")}.`
      : "No blocked terms detected in title/snippet/source.",
    sourcePreference === "official_or_low_spoiler"
      ? "Source domain is usually lower-spoiler or official."
      : sourcePreference === "risky"
        ? "Source domain often contains recaps, comments, or wiki-style spoilers."
        : "Source domain has no special safety preference."
  ];

  return {
    ...raw,
    sourceDomain,
    safetyFlags: {
      blockedTerms,
      missingTerms,
      sourcePreference,
      warning: blockedTerms.length > 0 || missingTerms.length > 0 || sourcePreference === "risky"
    },
    confidenceNotes
  };
}
