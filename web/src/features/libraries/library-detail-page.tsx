import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Archive, ChevronLeft, Library } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorState } from "@/components/states";
import { ActivityTable } from "@/components/activity/activity-table";
import { libraryDetailApi, type LibraryRow } from "@/api/library-detail";
import { usePref } from "@/lib/prefs";
import { formatBytes, formatNumber } from "@/lib/format";
import { collectionIcon, collectionLabelKey, collectionUnitKey, num } from "./utils";
import { LibraryOverviewTab } from "./library-overview-tab";
import { LibraryItems } from "./library-items";
import { PurgeOptions, type PurgeOption } from "./purge-options";

const TABS = ["tabOverview", "tabItems", "tabActivity", "tabOptions"] as const;
type Tab = (typeof TABS)[number];

function LibraryHeader({ library }: { library: LibraryRow }) {
  const { t } = useTranslation();
  const Icon = collectionIcon(library.CollectionType);
  const stats = useQuery({ queryKey: ["libraryCardStats", library.Id], queryFn: () => libraryDetailApi.cardStatsFor(library.Id) });
  const meta = useQuery({ queryKey: ["libraryMetadata"], queryFn: libraryDetailApi.metadata });
  const m = meta.data?.find((x) => x.Id === library.Id);
  const s = stats.data;

  const facts = s
    ? [
        `${formatNumber(num(s.Library_Count))} ${t(collectionUnitKey(library.CollectionType)).toLowerCase()}`,
        library.CollectionType === "tvshows" ? `${formatNumber(num(s.Season_Count))} ${t("SEASONS").toLowerCase()}` : null,
        library.CollectionType === "tvshows" ? `${formatNumber(num(s.Episode_Count))} ${t("EPISODES").toLowerCase()}` : null,
        m?.Size ? formatBytes(num(m.Size), 2) : null,
        `${formatNumber(num(s.Plays))} ${t("UNITS.PLAYS").toLowerCase()}`,
      ].filter(Boolean)
    : [];

  return (
    <div className="mb-6">
      <Link to="/libraries" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" />
        {t("LIBRARIES")}
      </Link>
      <div className="flex items-center gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Icon className="size-7" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{library.Name}</h1>
            <Badge variant="secondary">{t(collectionLabelKey(library.CollectionType))}</Badge>
            {library.archived && (
              <Badge variant="warning">
                <Archive />
                {t("ARCHIVED")}
              </Badge>
            )}
          </div>
          {stats.isPending ? (
            <Skeleton className="mt-2 h-4 w-64" />
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">{facts.join(" · ")}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LibraryDetailPage() {
  const { libraryId = "" } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [storedTab, setTab] = usePref<string>(`PREF_LIBRARY_TAB_LAST_SELECTED_${libraryId}`, "tabOverview");
  const tab: Tab = (TABS as readonly string[]).includes(storedTab) ? (storedTab as Tab) : "tabOverview";

  const q = useQuery({
    queryKey: ["library", libraryId],
    queryFn: () => libraryDetailApi.library(libraryId),
    refetchInterval: 300_000,
  });

  if (q.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-20 w-full max-w-md" />
        <Skeleton className="h-9 w-80" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  const library = q.data || null;
  if (!library) return <EmptyState icon={Library} title={t("WS.LIBRARY_NOT_FOUND")} />;

  const purgeOptions: PurgeOption[] = (
    [
      { id: "lib", label: t("PURGE_OPTIONS.PURGE_LIBRARY_CACHE"), withActivity: false, archived: true },
      { id: "lib-act", label: t("PURGE_OPTIONS.PURGE_LIBRARY_CACHE_WITH_ACTIVITY"), withActivity: true, archived: true },
      { id: "items", label: t("PURGE_OPTIONS.PURGE_LIBRARY_ITEMS_CACHE"), withActivity: false, archived: false },
      { id: "items-act", label: t("PURGE_OPTIONS.PURGE_LIBRARY_ITEMS_CACHE_WITH_ACTIVITY"), withActivity: true, archived: false },
    ] as const
  )
    .filter((o) => o.archived === !!library.archived)
    .map((o) => ({
      id: o.id,
      label: o.label,
      withActivity: o.withActivity,
      run: () =>
        o.archived
          ? libraryDetailApi.purgeLibrary(library.Id, o.withActivity)
          : libraryDetailApi.purgeLibraryItems(library.Id, o.withActivity),
    }));

  const onPurged = (o: PurgeOption) => {
    qc.invalidateQueries({ queryKey: ["libraryCardStats"] });
    qc.invalidateQueries({ queryKey: ["libraryMetadata"] });
    if (o.id.startsWith("lib")) navigate("/libraries");
    else qc.invalidateQueries({ queryKey: ["libraryItems", library.Id] });
  };

  return (
    <div>
      <LibraryHeader library={library} />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="tabOverview">{t("TAB_CONTROLS.OVERVIEW")}</TabsTrigger>
          <TabsTrigger value="tabItems">{t("MEDIA")}</TabsTrigger>
          <TabsTrigger value="tabActivity">{t("TAB_CONTROLS.ACTIVITY")}</TabsTrigger>
          <TabsTrigger value="tabOptions">{t("TAB_CONTROLS.OPTIONS")}</TabsTrigger>
        </TabsList>
        <TabsContent value="tabOverview" className="mt-6">
          <LibraryOverviewTab library={library} />
        </TabsContent>
        <TabsContent value="tabItems" className="mt-6">
          <LibraryItems libraryId={library.Id} />
        </TabsContent>
        <TabsContent value="tabActivity" className="mt-6">
          <ActivityTable scope={{ kind: "library", id: library.Id }} prefKey="PREF_LIBRARY_ACTIVITY" />
        </TabsContent>
        <TabsContent value="tabOptions" className="mt-6">
          <PurgeOptions options={purgeOptions} onDone={onPurged} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
