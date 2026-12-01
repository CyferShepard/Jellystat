import { get } from "@/lib/api";

export interface RecentlyAddedItem {
  Name: string;
  SeriesName: string | null;
  Id: string;
  SeriesId: string | null;
  SeasonId: string | null;
  EpisodeId: string | null;
  SeasonNumber: number | null;
  EpisodeNumber: number | null;
  PrimaryImageHash: string | null;
  DateCreated: string;
  Type: string;
  ParentId: string;
  NewEpisodeCount?: number;
}

export const librariesApi = {
  recentlyAdded: (opts: { libraryid?: string; group?: boolean; limit?: number } = {}) =>
    get<RecentlyAddedItem[]>("/api/getRecentlyAdded", {
      GroupResults: opts.group ?? true,
      libraryid: opts.libraryid,
      limit: opts.limit,
    }),
};

export interface Library {
  Id: string;
  Name: string;
  CollectionType: string;
  archived?: boolean;
  [k: string]: unknown;
}

export const librariesListApi = {
  list: () => get<Library[]>("/api/getLibraries"),
};
