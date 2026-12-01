import { useEffect, useMemo, useRef, useState } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Loader2, PackageOpen, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, ErrorState } from "@/components/states";
import { libraryDetailApi, type LibraryItemWithStats, type LibraryItemsSort } from "@/api/library-detail";
import { useDebounce } from "@/hooks/use-debounce";
import { usePref } from "@/lib/prefs";
import { formatBytes, formatDate, formatDuration, formatNumber } from "@/lib/format";
import { MediaCard, posterGrid } from "./media-card";
import { num } from "./utils";

const PAGE_SIZE = 50;
const SORTS: { id: LibraryItemsSort; key: string }[] = [
  { id: "Title", key: "TITLE" },
  { id: "Date", key: "SETTINGS_PAGE.DATE_ADDED" },
  { id: "Views", key: "VIEWS" },
  { id: "WatchTime", key: "WATCH_TIME" },
  { id: "Size", key: "SETTINGS_PAGE.SIZE" },
];
type ArchiveFilter = "all" | "true" | "false";

function metaFor(item: LibraryItemWithStats, sort: LibraryItemsSort, t: (k: string) => string) {
  switch (sort) {
    case "Date":
      return formatDate(item.DateCreated);
    case "Views":
      return `${formatNumber(num(item.times_played))} ${t("UNITS.PLAYS").toLowerCase()}`;
    case "WatchTime":
      return formatDuration(num(item.total_play_time));
    case "Size":
      return item.Size ? formatBytes(num(item.Size), 2) : "—";
    default:
      return item.ProductionYear ?? undefined;
  }
}

export function LibraryItems({ libraryId }: { libraryId: string }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search, 300);
  const [sort, setSort] = usePref<LibraryItemsSort>("PREF_sortOrder", "Title");
  const [asc, setAsc] = usePref<boolean>("PREF_sortAsc", true);
  const [archived, setArchived] = usePref<ArchiveFilter>("PREF_archiveFilterValue", "all");
  const sentinel = useRef<HTMLDivElement>(null);

  const q = useInfiniteQuery({
    queryKey: ["libraryItems", libraryId, sort, asc, debounced],
    queryFn: ({ pageParam }) =>
      libraryDetailApi.items(libraryId, { page: pageParam, size: PAGE_SIZE, search: debounced, sort, desc: !asc }),
    initialPageParam: 1,
    getNextPageParam: (last, _all, lastParam) => (lastParam < Number(last.pages ?? 0) ? lastParam + 1 : undefined),
    placeholderData: keepPreviousData,
  });

  const items = useMemo(
    () =>
      (q.data?.pages ?? [])
        .flatMap((p) => p.results ?? [])
        .filter((i) => archived === "all" || i.archived === (archived === "true")),
    [q.data, archived],
  );

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = q;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const changeSort = (s: LibraryItemsSort) => {
    setSort(s);
    setAsc(s === "Title");
  };

  return (
    <section>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("SEARCH")} className="pl-9" />
        </div>
        <div className="flex gap-2">
          <Select value={archived} onValueChange={(v) => setArchived(v as ArchiveFilter)}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("ALL")}</SelectItem>
              <SelectItem value="true">{t("ARCHIVED")}</SelectItem>
              <SelectItem value="false">{t("NOT_ARCHIVED")}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => changeSort(v as LibraryItemsSort)}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {t(s.key)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Tooltip content={asc ? t("WS.SORT_ASC") : t("WS.SORT_DESC")}>
            <Button variant="outline" size="icon" onClick={() => setAsc(!asc)} aria-label={asc ? t("WS.SORT_ASC") : t("WS.SORT_DESC")}>
              {asc ? <ArrowUpNarrowWide /> : <ArrowDownWideNarrow />}
            </Button>
          </Tooltip>
        </div>
      </div>

      {q.isPending ? (
        <div className={posterGrid}>
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3]" />
          ))}
        </div>
      ) : q.isError && items.length === 0 ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState icon={PackageOpen} title={t("WS.NO_ITEMS")} />
      ) : (
        <div className={posterGrid}>
          {items.map((i) => (
            <MediaCard
              key={i.Id}
              to={`/libraries/item/${i.Id}`}
              imageId={i.Id}
              type={i.Type}
              ratio={i.Type === "Audio" || i.Type === "MusicAlbum" ? "square" : "poster"}
              blurhash={i.PrimaryImageHash}
              archived={i.archived}
              title={i.Name}
              subtitle={metaFor(i, sort, t)}
              badge={sort !== "Size" && i.Size ? formatBytes(num(i.Size)) : undefined}
            />
          ))}
        </div>
      )}

      <div ref={sentinel} className="flex justify-center py-6">
        {isFetchingNextPage ? (
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        ) : hasNextPage ? (
          <Button variant="ghost" size="sm" onClick={() => fetchNextPage()}>
            {t("WS.LOAD_MORE")}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
