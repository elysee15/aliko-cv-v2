"use client";

import { useLiveQuery } from "@tanstack/react-db";

import { EXAMPLE_COMMUNITY } from "../models/examples";
import { BASE_GALLERY, fromCommunity } from "../models/gallery-items";
import {
  bookmarkCollection,
  communityCollection,
  reportCollection,
  reviewCollection,
} from "../models/store";

/** Tout ce que la galerie lit : modèles (base + exemples + communauté), avis, signalements, enregistrements. */
export function useCommunityData() {
  const community = useLiveQuery((q) => q.from({ c: communityCollection }));
  const reviews = useLiveQuery((q) => q.from({ r: reviewCollection }));
  const reports = useLiveQuery((q) => q.from({ r: reportCollection }));
  const bookmarks = useLiveQuery((q) => q.from({ b: bookmarkCollection }));

  return {
    items: [
      ...BASE_GALLERY,
      ...[...EXAMPLE_COMMUNITY, ...community.data].map(fromCommunity),
    ],
    reviews: reviews.data,
    hidden: new Set(reports.data.map((r) => r.id)),
    bookmarked: new Set(bookmarks.data.map((b) => b.id)),
    ready: [community, reviews, reports, bookmarks].every((q) => q.isReady),
    failed: [community, reviews, reports, bookmarks].some(
      (q) => q.isLoadingError,
    ),
  };
}
