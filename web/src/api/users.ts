import { get, post } from "@/lib/api";

/** Postgres `interval` as serialized by node-postgres (only non-zero parts are present). */
export interface PgInterval {
  years?: number;
  months?: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  milliseconds?: number;
}

export function intervalToSeconds(i: PgInterval | null | undefined): number | null {
  if (!i || typeof i !== "object") return null;
  return (
    (i.years ?? 0) * 31_557_600 +
    (i.months ?? 0) * 2_629_743 +
    (i.days ?? 0) * 86_400 +
    (i.hours ?? 0) * 3_600 +
    (i.minutes ?? 0) * 60 +
    (i.seconds ?? 0) +
    (i.milliseconds ?? 0) / 1000
  );
}

/** Row of the `jf_all_user_activity` view. */
export interface UserActivitySummary {
  UserId: string;
  UserName: string;
  PrimaryImageTag: string | null;
  LastWatched: string | null;
  NowPlayingItemId: string | null;
  LastActivityDate: string | null;
  LastClient: string | null;
  TotalPlays: string | number | null;
  TotalWatchTime: string | number | null;
  LastSeen: PgInterval | null;
}

/** Row of `jf_users`. */
export interface UserDetails {
  Id: string;
  Name: string;
  PrimaryImageTag: string | null;
  LastLoginDate: string | null;
  LastActivityDate: string | null;
  IsAdministrator: boolean;
}

export interface UserPeriodStats {
  Plays: number | string;
  total_playback_duration: number | string | null;
  UserId: string;
  Name: string;
}

/** Row of `fs_last_user_activity`. */
export interface UserLastPlayed {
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

export interface GenreStat {
  genre: string;
  duration: number | string | null;
  plays: number | string;
}

export const usersApi = {
  allActivity: () => get<UserActivitySummary[]>("/stats/getAllUserActivity"),
  /** User ids excluded from tracking. Backend may answer `{error}` when config is missing. */
  untracked: async () => {
    const r = await get<string[] | { error: string }>("/api/UntrackedUsers");
    return Array.isArray(r) ? r : [];
  },
  /** Toggles tracking for a user; returns the new list of excluded user ids. */
  toggleTracked: (userId: string) => post<string[]>("/api/setUntrackedUsers", { userId }),
  details: (userid: string) =>
    post<UserDetails | "">("/api/getUserDetails", { userid }).then((r) => r || null),
  /** Plays / watch time over the last `hours` (backend returns an empty body when there's no activity). */
  periodStats: (userid: string, hours: number) =>
    post<UserPeriodStats | "">("/stats/getGlobalUserStats", { userid, hours }).then((r) => r || null),
  lastPlayed: (userid: string) => post<UserLastPlayed[]>("/stats/getUserLastPlayed", { userid }),
  genreStats: (userid: string) =>
    get<{ results?: GenreStat[] }>("/stats/getGenreUserStats", { userid, size: 200 }).then(
      (r) => r.results ?? [],
    ),
};
