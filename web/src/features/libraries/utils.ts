import { Film, Folder, Music, Tv, type LucideIcon } from "lucide-react";

export function collectionIcon(type: string | null | undefined): LucideIcon {
  if (type === "tvshows") return Tv;
  if (type === "movies") return Film;
  if (type === "music") return Music;
  return Folder;
}

/** Translation key for a library collection type ("Series", "Movies"…). */
export function collectionLabelKey(type: string | null | undefined) {
  if (type === "tvshows") return "SERIES";
  if (type === "movies") return "MOVIES";
  if (type === "music") return "MUSIC";
  return "WS.MIXED";
}

/** Translation key for the unit counted by `Library_Count`. */
export function collectionUnitKey(type: string | null | undefined) {
  if (type === "tvshows") return "SERIES";
  if (type === "movies") return "MOVIES";
  if (type === "music") return "SONGS";
  return "FILES";
}

export const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};
