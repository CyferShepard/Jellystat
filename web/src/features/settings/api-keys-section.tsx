import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Copy, KeyRound, Loader2, Plus, Trash2 } from "lucide-react";
import { settingsApi, type ApiKey } from "@/api/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip } from "@/components/ui/tooltip";
import { Pagination } from "@/components/data-table/pagination";
import { EmptyState, ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { ConfirmDialog, SettingsCard, useConfirm } from "./settings-ui";

const KEY = ["settings", "apiKeys"];
const PAGE_SIZE = 10;

export function ApiKeysSection() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [page, setPage] = useState(1);
  const confirm = useConfirm<ApiKey>();
  const q = useQuery({ queryKey: KEY, queryFn: settingsApi.apiKeys });

  const add = useMutation({
    mutationFn: () => settingsApi.addApiKey(name.trim()),
    onSuccess: (keys) => {
      qc.setQueryData(KEY, keys);
      setName("");
      toast.success(t("WS.API_KEY_CREATED"));
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (k: ApiKey) => settingsApi.deleteApiKey(k.key),
    onSuccess: () => {
      toast.success(t("WS.API_KEY_DELETED"));
      qc.invalidateQueries({ queryKey: KEY });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const keys = q.data ?? [];
  const pages = Math.max(1, Math.ceil(keys.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = keys.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  async function copy(key: string) {
    try {
      await navigator.clipboard.writeText(key);
      toast.success(t("WS.COPIED"));
    } catch {
      toast.error(t("WS.COPY_FAILED"));
    }
  }

  return (
    <SettingsCard title={t("SETTINGS_PAGE.API_KEYS")} description={t("WS.SETTINGS_API_KEYS_DESCRIPTION")}>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) add.mutate();
        }}
      >
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("SETTINGS_PAGE.KEY_NAME")}
          aria-label={t("SETTINGS_PAGE.KEY_NAME")}
          className="sm:max-w-sm"
        />
        <Button type="submit" disabled={!name.trim() || add.isPending}>
          {add.isPending ? <Loader2 className="animate-spin" /> : <Plus />}
          {t("SETTINGS_PAGE.ADD_KEY")}
        </Button>
      </form>

      {q.isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : q.error ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : keys.length === 0 ? (
        <EmptyState icon={KeyRound} title={t("ERROR_MESSAGES.NO_API_KEYS")} />
      ) : (
        <div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("SETTINGS_PAGE.NAME")}</TableHead>
                  <TableHead>{t("SETTINGS_PAGE.KEY")}</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((k) => (
                  <TableRow key={k.key}>
                    <TableCell className="font-medium">{k.name}</TableCell>
                    <TableCell>
                      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">{k.key}</code>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Tooltip content={t("WS.COPY")}>
                          <Button variant="ghost" size="icon-sm" aria-label={t("WS.COPY")} onClick={() => copy(k.key)}>
                            <Copy />
                          </Button>
                        </Tooltip>
                        <Tooltip content={t("DELETE")}>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-danger hover:text-danger"
                            aria-label={t("DELETE")}
                            disabled={remove.isPending && remove.variables?.key === k.key}
                            onClick={() => confirm.ask(k)}
                          >
                            <Trash2 />
                          </Button>
                        </Tooltip>
                      </div>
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
        {...confirm.dialogProps}
        title={t("WS.API_KEY_DELETE_TITLE")}
        description={t("WS.API_KEY_DELETE_DESCRIPTION", { name: confirm.target?.name ?? "" })}
        confirmLabel={t("DELETE")}
        onConfirm={() => confirm.target && remove.mutate(confirm.target)}
      />
    </SettingsCard>
  );
}
