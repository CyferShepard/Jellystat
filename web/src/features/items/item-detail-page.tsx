import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { AxiosError } from "axios";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorState } from "@/components/states";
import { ActivityTable } from "@/components/activity/activity-table";
import { itemsApi, type ItemDetails } from "@/api/items";
import { GlobalStats } from "@/features/libraries/global-stats";
import { PurgeOptions, type PurgeOption } from "@/features/libraries/purge-options";
import { ItemHeader } from "./item-header";
import { ItemChildren } from "./item-children";
import { ItemNotFound } from "./item-not-found";

function ItemView({ itemId, item }: { itemId: string; item: ItemDetails }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState("tabOverview");
  const activeTab = tab === "tabOptions" && !item.archived ? "tabOverview" : tab;

  const purgeOptions: PurgeOption[] = [
    { id: "item", label: t("PURGE_OPTIONS.PURGE_CACHE"), withActivity: false },
    { id: "item-act", label: t("PURGE_OPTIONS.PURGE_CACHE_WITH_ACTIVITY"), withActivity: true },
  ].map((o) => ({ ...o, run: () => itemsApi.purge(itemId, o.withActivity) }));

  return (
    <Tabs value={activeTab} onValueChange={setTab}>
      <ItemHeader
        item={item}
        tabs={
          <TabsList>
            <TabsTrigger value="tabOverview">{t("TAB_CONTROLS.OVERVIEW")}</TabsTrigger>
            <TabsTrigger value="tabActivity">{t("TAB_CONTROLS.ACTIVITY")}</TabsTrigger>
            {item.archived && <TabsTrigger value="tabOptions">{t("TAB_CONTROLS.OPTIONS")}</TabsTrigger>}
          </TabsList>
        }
      />
      <TabsContent value="tabOverview" className="mt-0 flex flex-col gap-10">
        <GlobalStats
          title={t("GLOBAL_STATS.ITEM_STATS")}
          queryKey={["itemStats", itemId]}
          fetcher={(hours) => itemsApi.periodStats(itemId, hours)}
        />
        <ItemChildren type={item.Type} id={item.Id} />
      </TabsContent>
      <TabsContent value="tabActivity" className="mt-0">
        <ActivityTable scope={{ kind: "item", id: itemId }} prefKey="PREF_ITEM_ACTIVITY" />
      </TabsContent>
      {item.archived && (
        <TabsContent value="tabOptions" className="mt-0">
          <PurgeOptions
            options={purgeOptions}
            onDone={() => {
              qc.invalidateQueries({ queryKey: ["item", itemId] });
              navigate(-1);
            }}
          />
        </TabsContent>
      )}
    </Tabs>
  );
}

export default function ItemDetailPage() {
  const { itemId = "" } = useParams();
  const q = useQuery({
    queryKey: ["item", itemId],
    queryFn: () => itemsApi.details(itemId),
    refetchInterval: 300_000,
    retry: (count, err) => (err as AxiosError)?.response?.status !== 404 && count < 2,
  });

  if (q.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex gap-6 rounded-xl border p-6">
          <Skeleton className="aspect-[2/3] w-36 shrink-0 sm:w-44" />
          <div className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-4 h-12 w-full" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  const notFound = (q.isError && (q.error as AxiosError)?.response?.status === 404) || (q.isSuccess && !q.data);
  if (notFound) return <ItemNotFound itemId={itemId} onFetched={() => q.refetch()} />;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;

  return <ItemView key={itemId} itemId={itemId} item={q.data!} />;
}
