import { formatDuration } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Clock, PlayCircle } from "lucide-react";
import { RankCard } from "@/components/stat-card";
import { SectionTitle } from "@/components/layout/page-header";
import { usersApi, type GenreStat } from "@/api/users";

const TOP = 10;

function top(data: GenreStat[], f: (g: GenreStat) => number) {
  return [...data]
    .sort((a, b) => f(b) - f(a))
    .slice(0, TOP)
    .filter((g) => f(g) > 0);
}

/** Top genres by watch time and by plays (the old page used radar charts). */
export function UserGenres({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const q = useQuery({
    queryKey: ["userGenres", userId],
    queryFn: () => usersApi.genreStats(userId),
    refetchInterval: 300_000,
  });
  if (q.error || (q.data && q.data.length === 0)) return null;

  const hours = (g: GenreStat) => Math.round(Number(g.duration ?? 0) / 360) / 10;
  const plays = (g: GenreStat) => Number(g.plays ?? 0);
  const data = q.data ?? [];

  return (
    <section>
      <SectionTitle>{t("GENRES")}</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <RankCard
          title={t("WATCH_TIME")}
          icon={Clock}
          loading={q.isPending}
          rows={top(data, hours).map((g) => ({
            key: g.genre,
            label: g.genre,
            value: hours(g),
            display: formatDuration(Number(g.duration ?? 0)),
          }))}
        />
        <RankCard
          title={t("TOTAL_PLAYS")}
          icon={PlayCircle}
          loading={q.isPending}
          unit={t("UNITS.PLAYS")}
          rows={top(data, plays).map((g) => ({ key: g.genre, label: g.genre, value: plays(g) }))}
        />
      </div>
    </section>
  );
}
