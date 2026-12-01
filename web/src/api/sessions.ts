import { get } from "@/lib/api";

export interface MediaStream {
  Type: "Video" | "Audio" | "Subtitle" | string;
  Codec?: string;
  Height?: number;
  Width?: number;
  BitRate?: number;
  Channels?: number;
  DisplayTitle?: string;
  Language?: string;
}

export interface Session {
  Id: string;
  UserId: string;
  UserName: string;
  Client: string;
  DeviceName: string;
  ApplicationVersion?: string;
  RemoteEndPoint?: string;
  NowPlayingItem?: {
    Id: string;
    Name: string;
    Type: string;
    SeriesId?: string;
    SeriesName?: string;
    ParentIndexNumber?: number;
    IndexNumber?: number;
    RunTimeTicks?: number;
    Container?: string;
    Artists?: string[];
    MediaStreams?: MediaStream[];
    CurrentProgram?: { Name?: string; EndDate?: string };
  };
  PlayState?: {
    PositionTicks?: number;
    IsPaused?: boolean;
    AudioStreamIndex?: number;
    SubtitleStreamIndex?: number;
    PlayMethod?: string;
  };
  TranscodingInfo?: {
    IsVideoDirect?: boolean;
    IsAudioDirect?: boolean;
    Container?: string;
    VideoCodec?: string;
    AudioCodec?: string;
    AudioChannels?: number;
    Height?: number;
    Bitrate?: number;
    VideoBitrate?: number;
    AudioBitrate?: number;
    TranscodeReasons?: string[];
  };
}

export const sessionsApi = {
  list: () => get<Session[]>("/proxy/getSessions"),
};

export function resolution(height?: number) {
  if (!height) return "";
  if (height > 2160) return "8K";
  if (height > 1080) return "4K";
  if (height > 720) return "1080p";
  if (height > 480) return "720p";
  if (height > 360) return "480p";
  if (height > 240) return "360p";
  return "240p";
}
