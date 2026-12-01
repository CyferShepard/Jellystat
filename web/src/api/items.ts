import { del, post } from "@/lib/api";
import type { PeriodStats } from "./library-detail";

/**
 * Result of /api/getItemDetails. Shape depends on what the id matched:
 * a library item (Movie/Series/Audio…), a Season or an Episode.
 */
export interface ItemDetails {
  Id: string;
  Name: string;
  Type: string;
  ParentId?: string | null;
  LibraryName?: string | null;
  PrimaryImageHash?: string | null;
  archived?: boolean;
  // library item fields
  ProductionYear?: number | null;
  CommunityRating?: number | null;
  PremiereDate?: string | null;
  DateCreated?: string | null;
  RunTimeTicks?: number | string | null;
  Genres?: string[] | null;
  Status?: string | null;
  // file info (jf_item_info)
  FileName?: string | null;
  Path?: string | null;
  Size?: number | string | null;
  Bitrate?: number | string | null;
  // season / episode
  SeriesId?: string | null;
  SeriesName?: string | null;
  SeasonId?: string | null;
  SeasonName?: string | null;
  EpisodeId?: string | null;
  IndexNumber?: number | null;
  ParentIndexNumber?: number | null;
  OfficialRating?: string | null;
  // activity
  LastActivityDate?: string | null;
  times_played?: number | string | null;
  total_play_time?: number | string | null;
}

export interface SeasonRow {
  Id: string;
  Name: string;
  IndexNumber: number | null;
  SeriesId: string;
  SeriesName: string | null;
  Type: string;
  archived?: boolean;
  PrimaryImageHash: string | null;
  Episodes: number | string;
  Size: number | string | null;
}

export interface EpisodeRow {
  Id: string;
  EpisodeId: string;
  Name: string;
  IndexNumber: number | null;
  ParentIndexNumber: number | null;
  SeasonId: string;
  SeriesId: string;
  Type: string;
  archived?: boolean;
  RunTimeTicks?: number | string | null;
  PremiereDate?: string | null;
  PrimaryImageHash: string | null;
  Size: number | string | null;
}

export const itemsApi = {
  details: async (Id: string) => (await post<ItemDetails[]>("/api/getItemDetails", { Id }))?.[0] ?? null,
  seasons: (seriesId: string) => post<SeasonRow[]>("/api/getSeasons", { Id: seriesId }),
  episodes: (seasonId: string) => post<EpisodeRow[]>("/api/getEpisodes", { Id: seasonId }),
  periodStats: (itemid: string, hours: number) => post<PeriodStats | undefined>("/stats/getGlobalItemStats", { itemid, hours }),
  purge: (id: string, withActivity: boolean) => del<string>("/api/item/purge", { id, withActivity }),
  /** Fetches a single item from Jellyfin/Emby into the local database. */
  fetchItem: (itemId: string) => post<unknown>("/sync/fetchItem", { itemId }),
};
