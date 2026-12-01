import { useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Poster } from "@/components/media/poster";
import { SectionTitle } from "@/components/layout/page-header";
import { librariesApi, type RecentlyAddedItem } from "@/api/libraries";
import { usePref } from "@/lib/prefs";
import { timeAgo } from "@/lib/format";

function itemLink(r: RecentlyAddedItem) {
  return `/libraries/item/${(r.NewEpisodeCount != null ? r.SeasonId : r.EpisodeId) ?? r.Id}`;
}

function Tile({ r }: { r: RecentlyAddedItem }) {
  const { t } = useTranslation();
  const imageId = r.Type === "Episode" && r.SeriesId ? r.SeriesId : r.Id;
  const isEpisode = r.Type === "Episode";
  const sub =
    r.NewEpisodeCount != null
      ? `S${r.SeasonNumber} · ${r.NewEpisodeCount} ${t("EPISODES").toLowerCase()}`
      : isEpisode
        ? `S${r.SeasonNumber}:E${r.EpisodeNumber} · ${r.Name}`
        : timeAgo(r.DateCreated);
  return (
    <Link to={itemLink(r)} className="group w-32 shrink-0 snap-start sm:w-36">
      <div className="relative">
        <Poster id={imageId} blurhash={isEpisode ? null : r.PrimaryImageHash} type={r.Type} width={300} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-xl" />
        {r.NewEpisodeCount != null && (
          <span className="absolute right-1.5 top-1.5 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground shadow">
            +{r.NewEpisodeCount}
          </span>
        )}
      </div>
      <p className="mt-2 truncate text-sm font-medium">{r.SeriesName ?? r.Name}</p>
      <p className="truncate text-xs text-muted-foreground">{sub}</p>
    </Link>
  );
}

export function RecentlyAdded({ libraryId }: { libraryId?: string }) {
  const { t } = useTranslation();
  const [group] = usePref<boolean>("groupRecentlyAdded", true);
  const ref = useRef<HTMLDivElement>(null);
  const q = useQuery({
    queryKey: ["recentlyAdded", libraryId, group],
    queryFn: () => librariesApi.recentlyAdded({ libraryid: libraryId, group }),
  });
  if (q.data && q.data.length === 0) return null;

  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="min-w-0">
      <SectionTitle
        actions={
          <div className="hidden gap-1 sm:flex">
            <Button size="icon-sm" variant="ghost" onClick={() => scroll(-1)} aria-label="Previous">
              <ChevronLeft />
            </Button>
            <Button size="icon-sm" variant="ghost" onClick={() => scroll(1)} aria-label="Next">
              <ChevronRight />
            </Button>
          </div>
        }
      >
        {t("HOME_PAGE.RECENTLY_ADDED")}
      </SectionTitle>
      <div ref={ref} className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2 scrollbar-thin">
        {q.isPending
          ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] w-32 shrink-0 sm:w-36" />)
          : q.data?.map((r) => <Tile key={`${r.Id}-${r.SeasonId ?? ""}`} r={r} />)}
      </div>
    </section>
  );
}
