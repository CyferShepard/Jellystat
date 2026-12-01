import { get, post } from "@/lib/api";

export type ItemType = "Movie" | "Series" | "Audio";

export interface MostPlayedItem {
  Plays: number;
  total_playback_duration: number;
  Name: string;
  Id: string;
  PrimaryImageHash: string | null;
  archived?: boolean;
}
export interface PopularItem {
  unique_viewers: number;
  latest_activity_date: string;
  Name: string;
  Id: string;
  PrimaryImageHash: string | null;
  archived?: boolean;
}
export interface LibraryPlays {
  Plays: number;
  Id: string;
  Name: string;
  CollectionType: string;
}
export interface ClientPlays {
  Plays: number;
  Client: string;
}
export interface UserPlays {
  Plays: number;
  UserId: string;
  Name: string;
}
export interface CountByName {
  Name: string;
  Count: number;
}
export interface LibraryOverview {
  Id: string;
  Name: string;
  CollectionType: string;
  Library_Count: number;
  Season_Count: number;
  Episode_Count: number;
}

export const statsApi = {
  mostViewedByType: (days: number, type: ItemType) =>
    post<MostPlayedItem[]>("/stats/getMostViewedByType", { days, type }),
  mostPopularByType: (days: number, type: ItemType) =>
    post<PopularItem[]>("/stats/getMostPopularByType", { days, type }),
  mostViewedLibraries: (days: number) => post<LibraryPlays[]>("/stats/getMostViewedLibraries", { days }),
  mostUsedClients: (days: number) => post<ClientPlays[]>("/stats/getMostUsedClient", { days }),
  mostActiveUsers: (days: number) => post<UserPlays[]>("/stats/getMostActiveUsers", { days }),
  playbackMethods: (days: number) => post<CountByName[]>("/stats/getPlaybackMethodStats", { days }),
  libraryOverview: () => get<LibraryOverview[]>("/stats/getLibraryOverview"),
};
