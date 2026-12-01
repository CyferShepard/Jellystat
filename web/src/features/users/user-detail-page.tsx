import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { UserX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorState } from "@/components/states";
import { ActivityTable } from "@/components/activity/activity-table";
import { usersApi } from "@/api/users";
import { ActivityTimeline } from "@/features/timeline/activity-timeline";
import { UserHeader } from "./user-header";
import { UserPeriodStats } from "./user-period-stats";
import { UserGenres } from "./user-genres";
import { UserLastWatched } from "./user-last-watched";

const TABS = ["overview", "activity", "timeline"] as const;
type Tab = (typeof TABS)[number];

export default function UserDetailPage() {
  const { t } = useTranslation();
  const { userId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const tab: Tab = TABS.includes(params.get("tab") as Tab) ? (params.get("tab") as Tab) : "overview";
  const setTab = (v: string) => setParams(v === "overview" ? {} : { tab: v }, { replace: true });

  const q = useQuery({
    queryKey: ["userDetails", userId],
    queryFn: () => usersApi.details(userId),
    refetchInterval: 300_000,
  });

  if (q.isPending) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-20 rounded-full" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[104px]" />
          ))}
        </div>
      </div>
    );
  }
  if (q.error) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  if (!q.data) return <EmptyState icon={UserX} title={t("WS.USER_NOT_FOUND")} />;

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <UserHeader user={q.data}>
        <TabsList>
          <TabsTrigger value="overview">{t("TAB_CONTROLS.OVERVIEW")}</TabsTrigger>
          <TabsTrigger value="activity">{t("TAB_CONTROLS.ACTIVITY")}</TabsTrigger>
          <TabsTrigger value="timeline">{t("TAB_CONTROLS.TIMELINE")}</TabsTrigger>
        </TabsList>
      </UserHeader>

      <TabsContent value="overview" className="mt-0 flex flex-col gap-10">
        <UserPeriodStats userId={userId} />
        <UserLastWatched userId={userId} />
        <UserGenres userId={userId} />
      </TabsContent>
      <TabsContent value="activity" className="mt-0">
        <ActivityTable
          scope={{ kind: "user", id: userId }}
          prefKey="PREF_USER_ACTIVITY"
          hideColumns={["user"]}
          libraryFilter
        />
      </TabsContent>
      <TabsContent value="timeline" className="mt-0">
        <div className="mx-auto max-w-3xl">
          <ActivityTimeline userId={userId} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
