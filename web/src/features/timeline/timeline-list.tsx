import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/states";
import { timelineApi } from "@/api/timeline";
import { groupAdjacentSeasons, groupByDay } from "./helpers";
import { TimelineEntryCard } from "./timeline-entry";

const PAGE = 40;

function DayHeader({ date }: { date: Date }) {
  const { i18n } = useTranslation();
  const lang = i18n.language || "en-GB";
  const weekday = date.toLocaleDateString(lang, { weekday: "long" });
  const full = date.toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="relative flex items-center gap-3 pb-3 pl-8 pt-1 sm:pl-10">
      <span
        aria-hidden
        className="absolute left-[5px] top-1.5 size-[22px] rounded-full border bg-muted sm:left-[9px]"
      />
      <span className="text-sm font-semibold capitalize">{weekday}</span>
      <span className="text-xs text-muted-foreground">{full}</span>
    </div>
  );
}

export function TimelineList({ userId, libraries }: { userId: string; libraries: string[] }) {
  const { t } = useTranslation();
  const [limit, setLimit] = useState(PAGE);
  const q = useQuery({
    queryKey: ["timeline", userId, libraries],
    queryFn: () => timelineApi.entries(userId, libraries),
    select: groupAdjacentSeasons,
  });

  const days = useMemo(() => groupByDay((q.data ?? []).slice(0, limit)), [q.data, limit]);

  if (q.isPending) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }
  if (q.error) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  if (!q.data.length) return <EmptyState icon={History} title={t("ERROR_MESSAGES.NO_ACTIVITY")} />;

  return (
    <div className="relative">
      {/* vertical rail */}
      <span aria-hidden className="absolute bottom-2 left-4 top-2 w-px bg-border sm:left-5" />
      <div className="flex flex-col gap-6">
        {days.map((d) => (
          <section key={d.key}>
            <DayHeader date={d.date} />
            <div className="flex flex-col gap-2.5">
              {d.entries.map((e) => (
                <TimelineEntryCard
                  key={`${e.Title}-${e.SeasonName}-${e.FirstActivityDate}-${e.LastActivityDate}`}
                  entry={e}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      {q.data.length > limit && (
        <div className="relative mt-6 flex justify-center">
          <Button variant="outline" size="sm" onClick={() => setLimit((l) => l + PAGE)}>
            {t("WS.SHOW_MORE")} · {q.data.length - limit}
          </Button>
        </div>
      )}
    </div>
  );
}
