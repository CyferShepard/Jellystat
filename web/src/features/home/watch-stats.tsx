import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Film, Flame, Library, MonitorSmartphone, Music, PlayCircle, Tv, Users } from "lucide-react";
import { RankCard } from "@/components/stat-card";
import { PeriodSelect } from "@/components/period-select";
import { SectionTitle } from "@/components/layout/page-header";
import { statsApi, type ItemType } from "@/api/stats";
import { usePref } from "@/lib/prefs";

function MostViewed({ days, type, title, icon }: { days: number; type: ItemType; title: string; icon: typeof Film }) {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ["mostViewed", type, days], queryFn: () => statsApi.mostViewedByType(days, type), refetchInterval: 300_000 });
  if (q.data && q.data.length === 0) return null;
  const top = q.data?.[0];
  return (
    <RankCard
      title={title}
      icon={icon}
      loading={q.isPending}
      unit={t("UNITS.PLAYS")}
      hero={top ? { kind: "item", id: top.Id, blurhash: top.PrimaryImageHash } : undefined}
      rows={q.data?.map((r) => ({ key: r.Id, label: r.Name, value: Number(r.Plays), to: `/libraries/item/${r.Id}` }))}
    />
  );
}

function MostPopular({ days, type, title, icon }: { days: number; type: ItemType; title: string; icon: typeof Film }) {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ["mostPopular", type, days], queryFn: () => statsApi.mostPopularByType(days, type), refetchInterval: 300_000 });
  if (q.data && q.data.length === 0) return null;
  const top = q.data?.[0];
  return (
    <RankCard
      title={title}
      icon={icon}
      loading={q.isPending}
      unit={t("USERS")}
      hero={top ? { kind: "item", id: top.Id, blurhash: top.PrimaryImageHash } : undefined}
      rows={q.data?.map((r) => ({ key: r.Id, label: r.Name, value: Number(r.unique_viewers), to: `/libraries/item/${r.Id}` }))}
    />
  );
}

export function WatchStats() {
  const { t } = useTranslation();
  const [days, setDays] = usePref<number>("PREF_HOME_STAT_DAYS", 30);
  const d = Number(days) || 30;

  const libs = useQuery({ queryKey: ["mostViewedLibraries", d], queryFn: () => statsApi.mostViewedLibraries(d) });
  const clients = useQuery({ queryKey: ["mostUsedClients", d], queryFn: () => statsApi.mostUsedClients(d) });
  const users = useQuery({ queryKey: ["mostActiveUsers", d], queryFn: () => statsApi.mostActiveUsers(d) });
  const methods = useQuery({ queryKey: ["playbackMethods", d], queryFn: () => statsApi.playbackMethods(d) });
  const topUser = users.data?.[0];

  return (
    <section>
      <SectionTitle actions={<PeriodSelect value={d} onChange={setDays} />}>{t("HOME_PAGE.WATCH_STATISTIC")}</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        <MostViewed days={d} type="Movie" title={t("STAT_CARDS.MOST_VIEWED_MOVIES")} icon={Film} />
        <MostPopular days={d} type="Movie" title={t("STAT_CARDS.MOST_POPULAR_MOVIES")} icon={Flame} />
        <MostViewed days={d} type="Series" title={t("STAT_CARDS.MOST_VIEWED_SERIES")} icon={Tv} />
        <MostPopular days={d} type="Series" title={t("STAT_CARDS.MOST_POPULAR_SERIES")} icon={Flame} />
        <MostViewed days={d} type="Audio" title={t("STAT_CARDS.MOST_LISTENED_MUSIC")} icon={Music} />
        <MostPopular days={d} type="Audio" title={t("STAT_CARDS.MOST_POPULAR_MUSIC")} icon={Flame} />
        {libs.data?.length !== 0 && (
          <RankCard
            title={t("STAT_CARDS.MOST_VIEWED_LIBRARIES")}
            icon={Library}
            loading={libs.isPending}
            unit={t("UNITS.PLAYS")}
            rows={libs.data?.slice(0, 5).map((r) => ({ key: r.Id, label: r.Name, value: Number(r.Plays), to: `/libraries/${r.Id}` }))}
          />
        )}
        {clients.data?.length !== 0 && (
          <RankCard
            title={t("STAT_CARDS.MOST_USED_CLIENTS")}
            icon={MonitorSmartphone}
            loading={clients.isPending}
            unit={t("UNITS.PLAYS")}
            rows={clients.data?.map((r) => ({ key: r.Client, label: r.Client, value: Number(r.Plays) }))}
          />
        )}
        {users.data?.length !== 0 && (
          <RankCard
            title={t("STAT_CARDS.MOST_ACTIVE_USERS")}
            icon={Users}
            loading={users.isPending}
            unit={t("UNITS.PLAYS")}
            hero={topUser ? { kind: "user", id: topUser.UserId, name: topUser.Name } : undefined}
            rows={users.data?.map((r) => ({ key: r.UserId, label: r.Name, value: Number(r.Plays), to: `/users/${r.UserId}` }))}
          />
        )}
        {methods.data?.length !== 0 && (
          <RankCard
            title={t("WS.PLAYBACK_METHODS")}
            icon={PlayCircle}
            loading={methods.isPending}
            unit={t("UNITS.PLAYS")}
            rows={methods.data?.map((r) => ({ key: r.Name ?? "?", label: r.Name ?? "—", value: Number(r.Count) }))}
          />
        )}
      </div>
    </section>
  );
}
