import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { backupApi, type BackupTable } from "@/api/backup";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { SettingsCard } from "./settings-ui";

const KEY = ["settings", "backupTables"];

/** Choose which tables are included in backups (/api/getBackupTables, /api/setExcludedBackupTable). */
export function BackupTablesCard() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: KEY, queryFn: backupApi.tables });

  const toggle = useMutation({
    mutationFn: (table: string) => backupApi.toggleTable(table),
    onMutate: (table) => {
      qc.setQueryData<BackupTable[]>(KEY, (old) => old?.map((x) => (x.value === table ? { ...x, Excluded: !x.Excluded } : x)));
    },
    onSuccess: (data) => {
      if (Array.isArray(data)) qc.setQueryData(KEY, data);
    },
    onError: (e) => {
      toast.error(errorMessage(e));
      qc.invalidateQueries({ queryKey: KEY });
    },
  });

  return (
    <SettingsCard title={t("WS.BACKUP_TABLES")} description={t("WS.BACKUP_TABLES_DESCRIPTION")}>
      {q.isPending ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : q.error ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {q.data.map((table) => {
            const id = `backup-table-${table.value}`;
            return (
              <label
                key={table.value}
                htmlFor={id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors hover:bg-muted/50"
              >
                <Checkbox id={id} checked={!table.Excluded} onCheckedChange={() => toggle.mutate(table.value)} />
                <span className={table.Excluded ? "truncate text-muted-foreground line-through" : "truncate"}>{table.name}</span>
              </label>
            );
          })}
        </div>
      )}
    </SettingsCard>
  );
}
