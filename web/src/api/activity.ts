import { http, post } from "@/lib/api";
import type { MediaStream } from "./sessions";

export interface PlaybackActivity {
  Id: string;
  UserId: string;
  UserName: string;
  NowPlayingItemId: string;
  NowPlayingItemName: string;
  SeriesName?: string | null;
  SeasonNumber?: number | null;
  EpisodeNumber?: number | null;
  EpisodeId?: string | null;
  FullName?: string;
  Client: string;
  DeviceName: string;
  RemoteEndPoint?: string;
  ActivityDateInserted: string;
  PlaybackDuration: number;
  PlayMethod?: string;
  ParentId?: string;
  OriginalContainer?: string;
  MediaStreams?: (MediaStream & { RealFrameRate?: number; AspectRatio?: string; VideoRange?: string })[];
  TranscodingInfo?: {
    IsVideoDirect?: boolean;
    IsAudioDirect?: boolean;
    Container?: string;
    VideoCodec?: string;
    AudioCodec?: string;
    AudioChannels?: number;
    Width?: number;
    Height?: number;
    Bitrate?: number;
    VideoBitrate?: number;
    AudioBitrate?: number;
    TranscodeReasons?: string[];
  } | null;
  TotalPlays?: number;
  results?: PlaybackActivity[];
}

export interface HistoryFilter {
  field: string;
  value?: string;
  min?: string;
  max?: string;
  in?: string;
}

export interface HistoryQuery {
  page: number; // 1-based
  size: number;
  search?: string;
  sort?: string;
  desc?: boolean;
  filters?: HistoryFilter[];
}

export interface HistoryPage {
  current_page: number;
  pages: number;
  size: number;
  results: PlaybackActivity[];
}

export type HistoryScope =
  | { kind: "all" }
  | { kind: "library"; id: string }
  | { kind: "item"; id: string }
  | { kind: "user"; id: string };

export async function fetchHistory(scope: HistoryScope, q: HistoryQuery): Promise<HistoryPage> {
  const params = {
    page: q.page,
    size: q.size,
    search: q.search || undefined,
    sort: q.sort,
    desc: q.desc,
    filters: q.filters?.length ? JSON.stringify(q.filters) : undefined,
  };
  switch (scope.kind) {
    case "all":
      return (await http.get<HistoryPage>("/api/getHistory", { params })).data;
    case "library":
      return (await http.post<HistoryPage>("/api/getLibraryHistory", { libraryid: scope.id }, { params })).data;
    case "item":
      return (await http.post<HistoryPage>("/api/getItemHistory", { itemid: scope.id }, { params })).data;
    case "user":
      return (await http.post<HistoryPage>("/api/getUserHistory", { userid: scope.id }, { params })).data;
  }
}

export const activityApi = {
  delete: (ids: string[]) => post("/api/deletePlaybackActivity", { ids }),
  geolocate: (ipAddress: string) => post<any>("/utils/geolocateIp", { ipAddress }),
};
