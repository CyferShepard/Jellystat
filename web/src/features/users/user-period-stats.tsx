import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Settings2 } from "lucide-react";
import { KpiCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionTitle } from "@/components/layout/page-header";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usersApi } from "@/api/users";
import { usePref } from "@/lib/prefs";
import { formatDuration, formatNumber } from "@/lib/format";

const PERIODS = [
  { days: 1, label: "GLOBAL_STATS.LAST_24_HRS" },
  { days: 7, label: "GLOBAL_STATS.LAST_7_DAYS" },
  { days: 30, label: "GLOBAL_STATS.LAST_30_DAYS" },
  { days: 180, label: "GLOBAL_STATS.LAST_180_DAYS" },
  { days: 365, label: "GLOBAL_STATS.LAST_365_DAYS" },
  { days: 9999, label: "GLOBAL_STATS.ALL_TIME" },
];

function PeriodCard({ userId, days, label }: { userId: string; days: number; label: string }) {
  const { t } = useTranslation();
  const q = useQuery({
    queryKey: ["userPeriodStats", userId, days],
    queryFn: () => usersApi.periodStats(userId, days * 24),
    refetchInterval: 300_000,
  });
  if (q.isPending) return <Skeleton className="h-[104px]" />;
  const plays = Number(q.data?.Plays ?? 0);
  const seconds = Number(q.data?.total_playback_duration ?? 0);
  return (
    <KpiCard
      label={label}
      value={formatDuration(seconds, { long: true })}
      hint={
        q.error ? t("WS.SOMETHING_WENT_WRONG") : `${formatNumber(plays)} ${t("UNITS.PLAYS").toLowerCase()}`
      }
    />
  );
}

/** Plays / watch time per period. Hidden periods share the old `PREF_GLOBAL_STATS` preference. */
export function UserPeriodStats({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const [hidden, setHidden] = usePref<number[]>("PREF_GLOBAL_STATS", [180, 365]);
  const visible = PERIODS.filter((p) => !hidden.includes(p.days));

  return (
    <section>
      <SectionTitle
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={t("WS.CUSTOMIZE")}>
                <Settings2 />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t("WS.VISIBLE_PERIODS")}</DropdownMenuLabel>
              {PERIODS.map((p) => (
                <DropdownMenuCheckboxItem
                  key={p.days}
                  checked={!hidden.includes(p.days)}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(on) =>
                    setHidden(on ? hidden.filter((d) => d !== p.days) : [...hidden, p.days])
                  }
                >
                  {t(p.label)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        }
      >
        {t("USERS_PAGE.USER_STATS")}
      </SectionTitle>
      {visible.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {visible.map((p) => (
            <PeriodCard key={p.days} userId={userId} days={p.days} label={t(p.label)} />
          ))}
        </div>
      )}
    </section>
  );
}
