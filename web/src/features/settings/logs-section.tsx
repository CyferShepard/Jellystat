import { Fragment, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ChevronRight, ScrollText } from "lucide-react";
import { settingsApi, type LogEntry } from "@/api/settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pagination } from "@/components/data-table/pagination";
import { EmptyState, ErrorState } from "@/components/states";
import { formatDateTime, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SettingsCard } from "./settings-ui";

const PAGE_SIZE = 10;

function resultVariant(result: string) {
  const r = result?.toLowerCase();
  if (r === "success") return "success" as const;
  if (r === "running") return "warning" as const;
  return "danger" as const;
}

/** Maps the backend's named log colors onto theme tokens. */
function lineClass(color: string | undefined) {
  switch (color?.toLowerCase()) {
    case "red":
      return "text-danger";
    case "yellow":
    case "orange":
      return "text-warning";
    case "dodgerblue":
    case "blue":
      return "text-info";
    case "lawngreen":
    case "green":
    case "lime":
      return "text-success";
    default:
      return "text-foreground/90";
  }
}

export function LogsSection() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["settings", "logs"], queryFn: settingsApi.logs, refetchInterval: 5_000 });

  const logs = Array.isArray(q.data) ? [...q.data].sort((a, b) => new Date(b.TimeRun).getTime() - new Date(a.TimeRun).getTime()) : [];
  const pages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = logs.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <SettingsCard title={t("SETTINGS_PAGE.LOGS")} description={t("WS.SETTINGS_LOGS_DESCRIPTION")}>
      {q.isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : q.error ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : logs.length === 0 ? (
        <EmptyState icon={ScrollText} title={t("ERROR_MESSAGES.NO_LOGS")} />
      ) : (
        <div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10" />
                  <TableHead>{t("SETTINGS_PAGE.NAME")}</TableHead>
                  <TableHead>{t("TYPE")}</TableHead>
                  <TableHead>{t("DATE")}</TableHead>
                  <TableHead>{t("SETTINGS_PAGE.DURATION")}</TableHead>
                  <TableHead>{t("SETTINGS_PAGE.EXECUTION_TYPE")}</TableHead>
                  <TableHead>{t("SETTINGS_PAGE.RESULTS")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((log) => (
                  <LogRow key={log.Id} log={log} open={open === log.Id} onToggle={() => setOpen(open === log.Id ? null : log.Id)} />
                ))}
              </TableBody>
            </Table>
          </div>
          {pages > 1 && <Pagination page={current} pages={pages} size={PAGE_SIZE} onPage={setPage} />}
        </div>
      )}
    </SettingsCard>
  );
}

function LogRow({ log, open, onToggle }: { log: LogEntry; open: boolean; onToggle: () => void }) {
  const { t } = useTranslation();
  const lines = log.Log ?? [];
  const expandable = lines.length > 0;
  const seconds = Number(log.Duration ?? 0);

  return (
    <Fragment>
      <TableRow className={cn(expandable && "cursor-pointer", open && "bg-muted/40")} onClick={expandable ? onToggle : undefined}>
        <TableCell>
          {expandable && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-expanded={open}
              aria-label={t("WS.TOGGLE_DETAILS")}
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
            >
              <ChevronRight className={cn("transition-transform", open && "rotate-90")} />
            </Button>
          )}
        </TableCell>
        <TableCell className="whitespace-nowrap font-medium">{log.Name}</TableCell>
        <TableCell className="whitespace-nowrap text-muted-foreground">{log.Type}</TableCell>
        <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(log.TimeRun)}</TableCell>
        <TableCell className="whitespace-nowrap tabular">{seconds < 60 ? `${seconds}s` : formatDuration(seconds, { long: true })}</TableCell>
        <TableCell className="whitespace-nowrap text-muted-foreground">{log.ExecutionType}</TableCell>
        <TableCell>
          <Badge variant={resultVariant(log.Result)} className="uppercase">
            {log.Result}
          </Badge>
        </TableCell>
      </TableRow>
      {open && (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={7} className="p-0">
            <div className="max-h-96 overflow-auto border-t bg-muted/30 px-4 py-3 font-mono text-xs leading-relaxed scrollbar-thin">
              {lines.map((line, i) => {
                const text = typeof line === "object" && line !== null ? (line.Message ?? "") : String(line);
                const color = typeof line === "object" && line !== null ? line.color : undefined;
                return (
                  <pre key={i} className={cn("whitespace-pre-wrap break-words", lineClass(color))}>
                    {text}
                  </pre>
                );
              })}
            </div>
          </TableCell>
        </TableRow>
      )}
    </Fragment>
  );
}
