import type { TimelineEntry } from "@/api/timeline";

export const MEDIA_TYPES = { Movies: "movies", Shows: "tvshows", Music: "music" } as const;

export type GroupedTimelineEntry = Omit<TimelineEntry, "EpisodeCount"> & { EpisodeCount: number };

/**
 * Port of the old `groupAdjacentSeasons`: consecutive entries that are seasons of the same show
 * are merged into one entry ("Season 1 - Season 3") spanning the whole time frame.
 * Input/output are ordered newest first (as returned by /api/getActivityTimeLine).
 */
export function groupAdjacentSeasons(entries: TimelineEntry[]): GroupedTimelineEntry[] {
  const list: (GroupedTimelineEntry | undefined)[] = [...entries]
    .reverse()
    .map((e) => ({ ...e, EpisodeCount: Number(e.EpisodeCount ?? 0) }));

  const out: GroupedTimelineEntry[] = [];
  for (let i = 0; i < list.length; i++) {
    const entry = list[i];
    if (!entry) continue;
    if (entry.MediaType !== MEDIA_TYPES.Shows || list[i + 1]?.Title !== entry.Title) {
      out.push(entry);
      continue;
    }
    let highest = entry.SeasonName;
    let last = entry;
    let episodes = entry.EpisodeCount;
    let j = i + 1;
    while (list[j] && list[j]!.Title === entry.Title) {
      const next = list[j]!;
      last = next;
      episodes += next.EpisodeCount;
      list[j] = undefined;
      // Seasons are not always sorted in the DB; keep the "highest" name.
      if ((highest ?? "").localeCompare(next.SeasonName ?? "") === -1) highest = next.SeasonName;
      j++;
    }
    out.push({
      ...entry,
      SeasonName: `${entry.SeasonName} - ${highest}`,
      LastActivityDate: last.LastActivityDate,
      EpisodeCount: episodes,
    });
  }
  return out.reverse();
}

/** Local-day key (YYYY-MM-DD) used to group the timeline. */
export function dayKey(date: string | Date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function groupByDay<T extends { LastActivityDate: string }>(entries: T[]) {
  const groups: { key: string; date: Date; entries: T[] }[] = [];
  for (const e of entries) {
    const key = dayKey(e.LastActivityDate);
    const g = groups[groups.length - 1];
    if (g && g.key === key) g.entries.push(e);
    else groups.push({ key, date: new Date(e.LastActivityDate), entries: [e] });
  }
  return groups;
}

/** The old frontend stored the selected user as a raw (non-JSON) string; convert it so usePref can read it. */
export function migrateRawPref(key: string) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return;
    try {
      JSON.parse(raw);
    } catch {
      localStorage.setItem(key, JSON.stringify(raw));
    }
  } catch {
    /* ignore */
  }
}
