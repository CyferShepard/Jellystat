import { del, get, post } from "@/lib/api";

/** Postgres `interval` as serialized by node-postgres (only non-zero parts present). */
export interface PgInterval {
  years?: number;
  months?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  milliseconds?: number;
}

/** Row of the `js_library_stats_overview` materialized view. */
export interface LibraryCardStats {
  Id: string;
  Name: string;
  CollectionType: string;
  ItemId: string | null;
  ItemName: string | null;
  ItemType: string | null;
  PrimaryImageHash: string | null;
  SeasonNumber: number | null;
  EpisodeNumber: number | null;
  EpisodeName: string | null;
  Plays: number | string;
  total_playback_duration: number | string | null;
  /** Sum of RunTimeTicks of the library content. */
  total_play_time: number | string | null;
  Library_Count: number | string;
  Season_Count: number | string;
  Episode_Count: number | string;
  archived: boolean;
  LastActivity: PgInterval | null;
}

export interface LibraryMetadata {
  Id: string;
  Name: string;
  Size: number | string | null;
  files: number | string;
}

export interface LibraryRow {
  Id: string;
  Name: string;
  CollectionType: string;
  archived: boolean;
  [k: string]: unknown;
}

export interface PeriodStats {
  Plays: number | string | null;
  total_playback_duration: number | string | null;
}

export interface GenreStat {
  genre: string;
  duration: number | string | null;
  plays: number | string;
}

export interface LibraryLastPlayed {
  Id: string;
  EpisodeId: string | null;
  Name: string;
  EpisodeName: string | null;
  SeasonNumber: number | null;
  EpisodeNumber: number | null;
  PrimaryImageHash: string | null;
  UserId: string;
  UserName: string;
  archived: boolean;
  LastPlayed: PgInterval | null;
}

export interface LibraryItemWithStats {
  Id: string;
  Name: string;
  Type: string;
  ParentId: string;
  PrimaryImageHash: string | null;
  ProductionYear: number | null;
  CommunityRating: number | null;
  DateCreated: string | null;
  RunTimeTicks: number | string | null;
  archived: boolean;
  Size: number | string | null;
  times_played: number | string;
  total_play_time: number | string;
}

export type LibraryItemsSort = "Title" | "Date" | "Views" | "WatchTime" | "Size";

export interface LibraryItemsPage {
  current_page: number | string;
  pages: number;
  size: number | string;
  results: LibraryItemWithStats[];
}

export const libraryDetailApi = {
  cardStats: () => get<LibraryCardStats[]>("/stats/getLibraryCardStats"),
  cardStatsFor: (libraryid: string) => post<LibraryCardStats | undefined>("/stats/getLibraryCardStats", { libraryid }),
  metadata: () => get<LibraryMetadata[]>("/stats/getLibraryMetadata"),
  library: (libraryid: string) => post<LibraryRow | "" | undefined>("/api/getLibrary", { libraryid }),
  periodStats: (libraryid: string, hours: number) =>
    post<PeriodStats | undefined>("/stats/getGlobalLibraryStats", { libraryid, hours }),
  genres: async (libraryid: string) =>
    (await get<{ results?: GenreStat[] }>("/stats/getGenreLibraryStats", { libraryid })).results ?? [],
  lastPlayed: (libraryid: string) => post<LibraryLastPlayed[]>("/stats/getLibraryLastPlayed", { libraryid }),
  items: (libraryid: string, q: { page: number; size: number; search?: string; sort: LibraryItemsSort; desc: boolean }) =>
    post<LibraryItemsPage>("/stats/getLibraryItemsWithStats", { libraryid }, {
      page: q.page,
      size: q.size,
      search: q.search || undefined,
      sort: q.sort,
      desc: q.desc,
    }),
  /** Removes the (archived) library, its items and optionally its playback activity. */
  purgeLibrary: (id: string, withActivity: boolean) => del<string>("/api/library/purge", { id, withActivity }),
  /** Removes the archived items of a library and optionally their playback activity. */
  purgeLibraryItems: (id: string, withActivity: boolean) => del<string>("/api/libraryItems/purge", { id, withActivity }),
};

/** Total seconds of a Postgres interval. */
export function intervalToSeconds(i: PgInterval | null | undefined) {
  if (!i) return null;
  return (
    (i.years ?? 0) * 31_557_600 +
    (i.months ?? 0) * 2_629_743 +
    (i.days ?? 0) * 86_400 +
    (i.hours ?? 0) * 3600 +
    (i.minutes ?? 0) * 60 +
    (i.seconds ?? 0) +
    (i.milliseconds ?? 0) / 1000
  );
}

/** Interval "ago" -> absolute Date. */
export function intervalToDate(i: PgInterval | null | undefined) {
  const s = intervalToSeconds(i);
  return s === null ? null : new Date(Date.now() - s * 1000);
}
