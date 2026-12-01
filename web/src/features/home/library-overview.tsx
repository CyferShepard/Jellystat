import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Film, Folder, Music, Tv } from "lucide-react";
import { KpiCard } from "@/components/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionTitle } from "@/components/layout/page-header";
import { statsApi, type LibraryOverview as LO } from "@/api/stats";
import { formatNumber } from "@/lib/format";

const groups = [
  { type: "movies", key: "LIBRARY_OVERVIEW.MOVIE_LIBRARIES", icon: Film, unit: "MOVIES" },
  { type: "tvshows", key: "LIBRARY_OVERVIEW.SHOW_LIBRARIES", icon: Tv, unit: "SERIES" },
  { type: "music", key: "LIBRARY_OVERVIEW.MUSIC_LIBRARIES", icon: Music, unit: "SONGS" },
  { type: "mixed", key: "LIBRARY_OVERVIEW.MIXED_LIBRARIES", icon: Folder, unit: "FILES" },
] as const;

function sum(rows: LO[], f: keyof LO) {
  return rows.reduce((a, r) => a + Number(r[f] ?? 0), 0);
}

export function LibraryOverview() {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ["libraryOverview"], queryFn: statsApi.libraryOverview });

  return (
    <section>
      <SectionTitle>{t("HOME_PAGE.LIBRARY_OVERVIEW")}</SectionTitle>
      {q.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {groups.map((g) => (
            <Skeleton key={g.type} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {groups.map((g) => {
            const rows = (q.data ?? []).filter((r) =>
              g.type === "mixed" ? !["movies", "tvshows", "music"].includes(r.CollectionType) : r.CollectionType === g.type,
            );
            if (!rows.length) return null;
            return (
              <KpiCard
                key={g.type}
                label={t(g.key)}
                icon={g.icon}
                value={formatNumber(sum(rows, "Library_Count"))}
                hint={
                  g.type === "tvshows"
                    ? `${formatNumber(sum(rows, "Season_Count"))} ${t("SEASONS").toLowerCase()} · ${formatNumber(sum(rows, "Episode_Count"))} ${t("EPISODES").toLowerCase()}`
                    : `${rows.length} ${t("LIBRARIES").toLowerCase()} · ${t(g.unit).toLowerCase()}`
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
