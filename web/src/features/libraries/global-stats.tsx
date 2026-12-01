import { useQueries } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Clock, PlayCircle, SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SectionTitle } from "@/components/layout/page-header";
import { ErrorState } from "@/components/states";
import type { PeriodStats } from "@/api/library-detail";
import { usePref } from "@/lib/prefs";
import { formatDuration, formatNumber } from "@/lib/format";
import { num } from "./utils";

const PERIODS = [
  { days: 1, key: "GLOBAL_STATS.LAST_24_HRS" },
  { days: 7, key: "GLOBAL_STATS.LAST_7_DAYS" },
  { days: 30, key: "GLOBAL_STATS.LAST_30_DAYS" },
  { days: 180, key: "GLOBAL_STATS.LAST_180_DAYS" },
  { days: 365, key: "GLOBAL_STATS.LAST_365_DAYS" },
  { days: 9999, key: "GLOBAL_STATS.ALL_TIME" },
] as const;

/**
 * Plays / watch time per period (24h, 7d, 30d, 180d, 365d, all time).
 * Hidden periods are shared with the old UI through the `PREF_GLOBAL_STATS` preference.
 */
export function GlobalStats({
  title,
  queryKey,
  fetcher,
}: {
  title: string;
  queryKey: readonly unknown[];
  fetcher: (hours: number) => Promise<PeriodStats | undefined>;
}) {
  const { t } = useTranslation();
  const [hidden, setHidden] = usePref<number[]>("PREF_GLOBAL_STATS", [180, 365]);
  const visible = PERIODS.filter((p) => !hidden.includes(p.days));

  const results = useQueries({
    queries: visible.map((p) => ({
      queryKey: [...queryKey, "period", p.days],
      queryFn: () => fetcher(p.days * 24),
      refetchInterval: 300_000,
    })),
  });

  const toggle = (days: number) => setHidden(hidden.includes(days) ? hidden.filter((d) => d !== days) : [...hidden, days]);
  const firstError = results.find((r) => r.isError);

  return (
    <section>
      <SectionTitle
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon-sm" variant="ghost" aria-label={t("WS.VISIBLE_PERIODS")}>
                <SlidersHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("WS.VISIBLE_PERIODS")}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {PERIODS.map((p) => (
                <DropdownMenuCheckboxItem
                  key={p.days}
                  checked={!hidden.includes(p.days)}
                  onCheckedChange={() => toggle(p.days)}
                  onSelect={(e) => e.preventDefault()}
                >
                  {t(p.key)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        }
      >
        {title}
      </SectionTitle>
      {firstError ? (
        <ErrorState error={firstError.error} onRetry={() => results.forEach((r) => r.isError && r.refetch())} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {visible.map((p, i) => {
            const r = results[i];
            return (
              <Card key={p.days} className="p-4">
                <div className="text-xs font-medium text-muted-foreground">{t(p.key)}</div>
                {r?.isPending ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                ) : (
                  <>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <PlayCircle className="size-4 self-center text-primary" />
                      <span className="text-2xl font-semibold tracking-tight tabular">{formatNumber(num(r?.data?.Plays))}</span>
                      <span className="text-xs text-muted-foreground">{t("UNITS.PLAYS").toLowerCase()}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Clock className="size-3.5" />
                      <span className="tabular">{formatDuration(num(r?.data?.total_playback_duration), { long: true })}</span>
                    </div>
                  </>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
