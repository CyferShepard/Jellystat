import { useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Archive, ChevronLeft, ChevronRight, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Poster } from "@/components/media/poster";
import { SectionTitle } from "@/components/layout/page-header";
import { EmptyState, ErrorState } from "@/components/states";
import { intervalToSeconds, usersApi, type UserLastPlayed } from "@/api/users";
import { timeAgo } from "@/lib/format";

function Tile({ r }: { r: UserLastPlayed }) {
  const { t } = useTranslation();
  const secs = intervalToSeconds(r.LastPlayed);
  const when = secs === null ? null : timeAgo(Date.now() - secs * 1000);
  const episode =
    r.SeasonNumber != null
      ? `S${r.SeasonNumber}:E${r.EpisodeNumber ?? "?"}${r.EpisodeName ? ` · ${r.EpisodeName}` : ""}`
      : null;
  return (
    <Link to={`/libraries/item/${r.EpisodeId || r.Id}`} className="group w-32 shrink-0 snap-start sm:w-36">
      <div className="relative">
        <Poster
          id={r.Id}
          blurhash={r.PrimaryImageHash}
          width={300}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-xl"
        />
        {r.archived && (
          <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-md bg-background/85 px-1.5 py-0.5 text-[10px] font-medium shadow">
            <Archive className="size-3" />
            {t("ARCHIVED")}
          </span>
        )}
      </div>
      <p className="mt-2 truncate text-sm font-medium">{r.Name}</p>
      {episode && <p className="truncate text-xs text-muted-foreground">{episode}</p>}
      {when && <p className="truncate text-xs text-muted-foreground">{when}</p>}
    </Link>
  );
}

export function UserLastWatched({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const q = useQuery({
    queryKey: ["userLastPlayed", userId],
    queryFn: () => usersApi.lastPlayed(userId),
    refetchInterval: 300_000,
  });
  const scroll = (dir: 1 | -1) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="min-w-0">
      <SectionTitle
        actions={
          !!q.data?.length && (
            <div className="hidden gap-1 sm:flex">
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => scroll(-1)}
                aria-label={t("TABLE_NAV_BUTTONS.PREVIOUS")}
              >
                <ChevronLeft />
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => scroll(1)}
                aria-label={t("TABLE_NAV_BUTTONS.NEXT")}
              >
                <ChevronRight />
              </Button>
            </div>
          )
        }
      >
        {t("LAST_WATCHED")}
      </SectionTitle>
      {q.error ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : q.data && q.data.length === 0 ? (
        <EmptyState icon={History} title={t("ERROR_MESSAGES.NO_ACTIVITY")} className="py-8" />
      ) : (
        <div ref={ref} className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2 scrollbar-thin">
          {q.isPending
            ? Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[2/3] w-32 shrink-0 sm:w-36" />
              ))
            : q.data.map((r, i) => <Tile key={`${r.Id}-${r.EpisodeId ?? ""}-${i}`} r={r} />)}
        </div>
      )}
    </section>
  );
}
