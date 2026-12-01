import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ArchiveRestore, DatabaseBackup, Download, Loader2, MoreHorizontal, Trash2, Upload } from "lucide-react";
import { backupApi, type BackupFile } from "@/api/backup";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pagination } from "@/components/data-table/pagination";
import { EmptyState, ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { formatBytes, formatDateTime } from "@/lib/format";
import { ConfirmDialog, SettingsCard, useConfirm } from "./settings-ui";

const KEY = ["settings", "backupFiles"];
const PAGE_SIZE = 10;

export function BackupFilesCard() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const confirmRestore = useConfirm<BackupFile>();
  const confirmDelete = useConfirm<BackupFile>();
  const q = useQuery({ queryKey: KEY, queryFn: backupApi.files, refetchInterval: 300_000 });
  const refresh = () => qc.invalidateQueries({ queryKey: KEY });

  const create = useMutation({
    mutationFn: backupApi.begin,
    onSuccess: (msg) => {
      toast.success(typeof msg === "string" ? msg : t("SUCCESS"));
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const upload = useMutation({
    mutationFn: (file: File) => backupApi.upload(file, setUploadPct),
    onSuccess: () => {
      toast.success(t("WS.BACKUP_UPLOADED"));
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => {
      setUploadPct(null);
      if (fileInput.current) fileInput.current.value = "";
    },
  });

  const restore = useMutation({
    mutationFn: (f: BackupFile) => backupApi.restore(f.name),
    onMutate: () => toast.loading(t("WS.BACKUP_RESTORING"), { id: "backup-restore" }),
    onSuccess: (msg) => toast.success(typeof msg === "string" ? msg : t("SUCCESS"), { id: "backup-restore" }),
    onError: (e) => toast.error(errorMessage(e), { id: "backup-restore" }),
    onSettled: refresh,
  });

  const remove = useMutation({
    mutationFn: (f: BackupFile) => backupApi.remove(f.name),
    onSuccess: () => toast.success(t("WS.BACKUP_DELETED")),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: refresh,
  });

  const download = useMutation({
    mutationFn: (f: BackupFile) => backupApi.download(f.name),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const files = [...(q.data ?? [])].sort((a, b) => new Date(b.datecreated).getTime() - new Date(a.datecreated).getTime());
  const pages = Math.max(1, Math.ceil(files.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = files.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const busy = (f: BackupFile) =>
    (restore.isPending && restore.variables?.name === f.name) ||
    (remove.isPending && remove.variables?.name === f.name) ||
    (download.isPending && download.variables?.name === f.name);

  return (
    <SettingsCard
      title={t("SETTINGS_PAGE.BACKUPS")}
      description={t("WS.BACKUPS_DESCRIPTION")}
      actions={
        <>
          <input
            ref={fileInput}
            type="file"
            accept=".json,.jsonl"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload.mutate(f);
            }}
          />
          <Button variant="outline" size="sm" disabled={upload.isPending} onClick={() => fileInput.current?.click()}>
            {upload.isPending ? <Loader2 className="animate-spin" /> : <Upload />}
            <span className="hidden sm:inline">{t("WS.UPLOAD")}</span>
          </Button>
          <Button size="sm" disabled={create.isPending} onClick={() => create.mutate()}>
            {create.isPending ? <Loader2 className="animate-spin" /> : <DatabaseBackup />}
            <span className="hidden sm:inline">{t("WS.BACKUP_NOW")}</span>
          </Button>
        </>
      }
    >
      {uploadPct !== null && (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Progress value={uploadPct} />
          <span className="w-10 text-right tabular">{uploadPct}%</span>
        </div>
      )}
      {q.isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : q.error ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : files.length === 0 ? (
        <EmptyState icon={DatabaseBackup} title={t("ERROR_MESSAGES.NO_BACKUPS")} />
      ) : (
        <div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("FILE_NAME")}</TableHead>
                  <TableHead>{t("DATE")}</TableHead>
                  <TableHead className="text-right">{t("SETTINGS_PAGE.SIZE")}</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((f) => (
                  <TableRow key={f.name}>
                    <TableCell className="max-w-[16rem] truncate font-mono text-xs" title={f.name}>
                      {f.name}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(f.datecreated)}</TableCell>
                    <TableCell className="whitespace-nowrap text-right tabular">{formatBytes(f.size, 2)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={t("ACTIONS")} disabled={busy(f)}>
                            {busy(f) ? <Loader2 className="animate-spin" /> : <MoreHorizontal />}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => download.mutate(f)}>
                            <Download />
                            {t("DOWNLOAD")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => confirmRestore.ask(f)}>
                            <ArchiveRestore />
                            {t("RESTORE")}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-danger focus:text-danger" onSelect={() => confirmDelete.ask(f)}>
                            <Trash2 />
                            {t("DELETE")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {pages > 1 && <Pagination page={current} pages={pages} size={PAGE_SIZE} onPage={setPage} />}
        </div>
      )}

      <ConfirmDialog
        {...confirmRestore.dialogProps}
        title={t("WS.BACKUP_RESTORE_TITLE")}
        description={t("WS.BACKUP_RESTORE_DESCRIPTION", { name: confirmRestore.target?.name ?? "" })}
        confirmLabel={t("RESTORE")}
        onConfirm={() => confirmRestore.target && restore.mutate(confirmRestore.target)}
      />
      <ConfirmDialog
        {...confirmDelete.dialogProps}
        title={t("WS.BACKUP_DELETE_TITLE")}
        description={t("WS.BACKUP_DELETE_DESCRIPTION", { name: confirmDelete.target?.name ?? "" })}
        confirmLabel={t("DELETE")}
        onConfirm={() => confirmDelete.target && remove.mutate(confirmDelete.target)}
      />
    </SettingsCard>
  );
}
