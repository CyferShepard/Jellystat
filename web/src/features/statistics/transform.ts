import type { ViewsBucket, ViewsResponse } from "@/api/statistics";
import { OTHER_COLOR, SERIES_COLORS, type ChartRow, type Series } from "@/components/charts/chart-theme";

export type Metric = "count" | "duration";

const OTHER_KEY = "other";
const MAX_SERIES = SERIES_COLORS.length;

/** Library name -> series key; libraries not in the map fold into "other". */
export interface LibraryMapping {
  series: Series[];
  keyOf: (library: string) => string;
}

function libraryTotals(resp: ViewsResponse, metric: Metric) {
  const totals = new Map<string, number>();
  for (const b of resp.stats) {
    for (const [name, v] of Object.entries(b)) {
      if (name === "Key" || typeof v !== "object" || v === null) continue;
      totals.set(name, (totals.get(name) ?? 0) + Number(v[metric] ?? 0));
    }
  }
  return totals;
}

/**
 * Stable library -> color mapping. Color follows the library (name order), never its rank;
 * with more than 6 libraries the top 5 by plays keep slots and the rest fold into "Other".
 */
export function buildLibraryMapping(resp: ViewsResponse, otherLabel: string): LibraryMapping {
  const names = [...new Set(resp.libraries.map((l) => l.Name))].sort((a, b) => a.localeCompare(b));
  const totals = libraryTotals(resp, "count");
  let kept = names;
  let hasOther = false;
  if (names.length > MAX_SERIES) {
    const top = new Set(
      [...names].sort((a, b) => (totals.get(b) ?? 0) - (totals.get(a) ?? 0)).slice(0, MAX_SERIES - 1),
    );
    kept = names.filter((n) => top.has(n));
    hasOther = true;
  }
  const keyByName = new Map(kept.map((n, i) => [n, `s${i}`]));
  const series: Series[] = kept.map((n, i) => ({ key: `s${i}`, label: n, color: SERIES_COLORS[i] }));
  if (hasOther) series.push({ key: OTHER_KEY, label: otherLabel, color: OTHER_COLOR });
  return { series, keyOf: (name) => keyByName.get(name) ?? OTHER_KEY };
}

/** Flattens backend buckets into chart rows for a metric, dropping series that are all-zero. */
export function toRows(resp: ViewsResponse, mapping: LibraryMapping, metric: Metric) {
  const rows: ChartRow[] = resp.stats.map((b: ViewsBucket) => {
    const row: ChartRow = { x: b.Key as string | number };
    for (const s of mapping.series) row[s.key] = 0;
    for (const [name, v] of Object.entries(b)) {
      if (name === "Key" || typeof v !== "object" || v === null) continue;
      const k = mapping.keyOf(name);
      row[k] = Number(row[k] ?? 0) + Number(v[metric] ?? 0);
    }
    return row;
  });
  const active = mapping.series.filter((s) => rows.some((r) => Number(r[s.key]) > 0));
  return { rows, series: active };
}

export const rowTotal = (row: ChartRow, series: Series[]) => series.reduce((a, s) => a + Number(row[s.key] ?? 0), 0);

export function sumRows(rows: ChartRow[], series: Series[]) {
  return rows.reduce((a, r) => a + rowTotal(r, series), 0);
}

export function peakRow(rows: ChartRow[], series: Series[]) {
  let best: ChartRow | undefined;
  let max = 0;
  for (const r of rows) {
    const v = rowTotal(r, series);
    if (v > max) {
      max = v;
      best = r;
    }
  }
  return best;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Localized weekday name from the backend's English day name. */
export function weekdayLabel(day: string | number, locale: string, width: "short" | "long" = "short") {
  const idx = WEEKDAYS.indexOf(String(day));
  if (idx < 0) return String(day);
  // 2023-01-01 was a Sunday
  return new Date(2023, 0, 1 + idx).toLocaleDateString(locale, { weekday: width });
}

export function hourLabel(hour: string | number, twelveHour: boolean) {
  const h = Number(hour);
  if (!twelveHour) return `${String(h).padStart(2, "0")}:00`;
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 === 0 ? 12 : h % 12} ${suffix}`;
}

export function dateLabel(key: string | number, locale: string, long = false) {
  const d = new Date(String(key));
  if (Number.isNaN(d.getTime())) return String(key);
  return d.toLocaleDateString(
    locale,
    long ? { weekday: "short", year: "numeric", month: "short", day: "numeric" } : { month: "short", day: "numeric" },
  );
}
