import { get } from "@/lib/api";

/** One library's numbers within a bucket. `duration` is in minutes. */
export interface BucketValue {
  count: number | string;
  duration: number | string;
}

/** A bucket (date / weekday / hour) keyed by library name, plus `Key`. */
export type ViewsBucket = { Key: string | number } & Record<string, BucketValue | string | number>;

export interface ViewsResponse {
  libraries: { Id: string; Name: string }[];
  stats: ViewsBucket[];
}

export type MediaTypeCounts = Record<"Audio" | "Movie" | "Series" | "Other", number | string>;

export const statisticsApi = {
  /** Daily buckets, `Key` like "Jan 05, 2025". */
  viewsOverTime: (days: number) => get<ViewsResponse>("/stats/getViewsOverTime", { days }),
  /** Weekday buckets, `Key` = "Sunday".."Saturday". */
  viewsByDays: (days: number) => get<ViewsResponse>("/stats/getViewsByDays", { days }),
  /** Hour buckets, `Key` = 0..23. */
  viewsByHour: (days: number) => get<ViewsResponse>("/stats/getViewsByHour", { days }),
  viewsByLibraryType: (days: number) => get<MediaTypeCounts>("/stats/getViewsByLibraryType", { days }),
};
