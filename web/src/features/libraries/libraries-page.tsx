import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, Library } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState, ErrorState } from "@/components/states";
import { libraryDetailApi } from "@/api/library-detail";
import { LibraryCard } from "./library-card";

export default function LibrariesPage() {
  const { t } = useTranslation();
  const [showArchived, setShowArchived] = useState(false);
  const stats = useQuery({ queryKey: ["libraryCardStats"], queryFn: libraryDetailApi.cardStats, refetchInterval: 3_600_000 });
  const meta = useQuery({ queryKey: ["libraryMetadata"], queryFn: libraryDetailApi.metadata, refetchInterval: 3_600_000 });

  const hasArchived = !!stats.data?.some((l) => l.archived);
  const libs = useMemo(
    () =>
      (stats.data ?? [])
        .filter((l) => !l.archived || showArchived)
        .sort((a, b) => Number(a.archived) - Number(b.archived) || a.Name.localeCompare(b.Name)),
    [stats.data, showArchived],
  );

  return (
    <div>
      <PageHeader
        title={t("LIBRARIES")}
        description={t("WS.LIBRARIES_DESCRIPTION")}
        actions={
          hasArchived && (
            <Button variant="outline" size="sm" onClick={() => setShowArchived(!showArchived)}>
              {showArchived ? <EyeOff /> : <Eye />}
              {showArchived ? t("HIDE_ARCHIVED_LIBRARIES") : t("SHOW_ARCHIVED_LIBRARIES")}
            </Button>
          )
        }
      />
      {stats.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : stats.isError ? (
        <ErrorState error={stats.error} onRetry={() => stats.refetch()} />
      ) : libs.length === 0 ? (
        <EmptyState icon={Library} title={t("WS.NO_LIBRARIES")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {libs.map((l) => (
            <LibraryCard key={l.Id} lib={l} meta={meta.data?.find((m) => m.Id === l.Id)} />
          ))}
        </div>
      )}
    </div>
  );
}
