import { get, post } from "@/lib/api";

/** Row of `fs_get_user_activity` (one "watch session" of a title / season). */
export interface TimelineEntry {
  UserName: string;
  Title: string;
  EpisodeCount: number | string | null;
  FirstActivityDate: string;
  LastActivityDate: string;
  TotalPlaybackDuration: number | string | null;
  SeasonName: string | null;
  /** Library CollectionType: "movies" | "tvshows" | "music" | ... */
  MediaType: string | null;
  NowPlayingItemId: string;
}

/** Row of the `js_library_metadata` view (libraries with non-archived items). */
export interface LibraryMetadata {
  Id: string;
  Name: string;
  Size: number | string | null;
  files: number | string;
}

export const timelineApi = {
  entries: (userId: string, libraries: string[]) =>
    post<TimelineEntry[]>("/api/getActivityTimeLine", { userId, libraries }),
  libraries: () => get<LibraryMetadata[]>("/stats/getLibraryMetadata"),
};
