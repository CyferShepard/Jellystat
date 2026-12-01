import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import i18n from "./i18n";
import { readPref } from "./prefs";
import "dayjs/locale/pt";
import "dayjs/locale/es";
import "dayjs/locale/fr";
import "dayjs/locale/de";
import "dayjs/locale/it";
import "dayjs/locale/ca";
import "dayjs/locale/pl";
import "dayjs/locale/zh";

dayjs.extend(relativeTime);

const locale = () => i18n.language || "en-GB";
export const is12h = () => readPref<boolean>("12hr", false);

export function formatNumber(n: number | string | null | undefined) {
  const v = Number(n ?? 0);
  return new Intl.NumberFormat(locale()).format(Number.isFinite(v) ? v : 0);
}

export function formatCompact(n: number | string | null | undefined) {
  const v = Number(n ?? 0);
  return new Intl.NumberFormat(locale(), { notation: "compact", maximumFractionDigits: 1 }).format(v);
}

/** Seconds -> "2d 4h", "3h 12m", "45m", "30s" */
export function formatDuration(totalSeconds: number | string | null | undefined, opts?: { long?: boolean }) {
  let s = Math.max(0, Math.floor(Number(totalSeconds ?? 0)));
  if (!s) return "0m";
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  const parts: string[] = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  if (m && (!d || opts?.long)) parts.push(`${m}m`);
  if (!d && !h && !m) parts.push(`${s}s`);
  return parts.slice(0, opts?.long ? 3 : 2).join(" ");
}

/** Jellyfin ticks (100ns) -> seconds */
export const ticksToSeconds = (ticks: number | string | null | undefined) => Number(ticks ?? 0) / 10_000_000;

/** Clock format of a position: 1:02:03 */
export function formatClock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? h + ":" : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

export function formatBytes(bytes: number | string | null | undefined, decimals = 1) {
  const b = Number(bytes ?? 0);
  if (!b) return "0 B";
  const k = 1024;
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(b) / Math.log(k)));
  return `${(b / Math.pow(k, i)).toFixed(i ? decimals : 0)} ${units[i]}`;
}

export function formatBitrate(bps: number | string | null | undefined) {
  const b = Number(bps ?? 0);
  if (!b) return "—";
  if (b >= 1_000_000) return `${(b / 1_000_000).toFixed(1)} Mbps`;
  return `${Math.round(b / 1000)} kbps`;
}

export function formatDateTime(date: string | number | Date | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleString(locale(), {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: is12h(),
  });
}

export function formatDate(date: string | number | Date | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(locale(), { year: "numeric", month: "short", day: "2-digit" });
}

export function formatTime(date: string | number | Date | null | undefined) {
  if (!date) return "—";
  return new Date(date).toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit", hour12: is12h() });
}

export function timeAgo(date: string | number | Date | null | undefined) {
  if (!date) return null;
  return dayjs(date).fromNow();
}
