/** Categorical slots, assigned in fixed order (never cycled). Max 6 series; fold the rest into "Other". */
export const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
] as const;

/** Neutral used for a folded "Other" series. */
export const OTHER_COLOR = "var(--muted-foreground)";

export interface Series {
  key: string;
  label: string;
  color: string;
}

export type ChartRow = { x: string | number } & Record<string, number | string>;

export type ValueFormatter = (v: number) => string;

/** Shared recessive axis styling. */
export const axisProps = {
  stroke: "var(--border)",
  tick: { fill: "var(--muted-foreground)", fontSize: 11 },
  tickLine: false,
  axisLine: false,
} as const;

export const gridProps = {
  stroke: "var(--border)",
  strokeWidth: 1,
  vertical: false,
} as const;

/** Clean tick numbers: full under 10k, compact above. */
export function tickNumber(v: number) {
  if (Math.abs(v) < 10_000) return new Intl.NumberFormat().format(v);
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(v);
}
