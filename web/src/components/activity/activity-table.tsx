import { Fragment, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ChevronRight, Columns3, Filter, Library as LibraryIcon, Search, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Pagination } from "@/components/data-table/pagination";
import { SortHeader } from "@/components/data-table/sort-header";
import { EmptyState, ErrorState } from "@/components/states";
import { UserAvatar } from "@/components/media/poster";
import { activityApi, fetchHistory, type HistoryFilter, type HistoryScope, type PlaybackActivity } from "@/api/activity";
import { librariesListApi } from "@/api/libraries";
import { useConfig } from "@/hooks/use-config";
import { useDebounce } from "@/hooks/use-debounce";
import { usePref } from "@/lib/prefs";
import { errorMessage } from "@/lib/api";
import { formatDateTime, formatDuration, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StreamInfoDialog } from "./stream-info-dialog";
import { IpInfoDialog } from "./ip-info-dialog";

type ColumnId = "user" | "ip" | "title" | "client" | "device" | "method" | "date" | "duration" | "plays";

const COLUMNS: { id: ColumnId; sort?: string; label: string; className?: string }[] = [
  { id: "user", sort: "UserName", label: "USER" },
  { id: "title", sort: "NowPlayingItemName", label: "TITLE", className: "min-w-64" },
  { id: "method", sort: "PlayMethod", label: "TYPE" },
  { id: "client", sort: "Client", label: "ACTIVITY_TABLE.CLIENT" },
  { id: "device", sort: "DeviceName", label: "ACTIVITY_TABLE.DEVICE" },
  { id: "ip", sort: "RemoteEndPoint", label: "ACTIVITY_TABLE.IP_ADDRESS" },
  { id: "date", sort: "ActivityDateInserted", label: "DATE" },
  { id: "duration", sort: "PlaybackDuration", label: "ACTIVITY_TABLE.TOTAL_PLAYBACK", className: "text-right" },
  { id: "plays", sort: "TotalPlays", label: "TOTAL_PLAYS", className: "text-right" },
];

const STREAM_TYPES = ["All", "Transcode", "DirectPlay", "DirectStream"] as const;

function titleOf(r: PlaybackActivity) {
  if (r.SeriesName) return { main: r.SeriesName, sub: `S${r.SeasonNumber ?? "?"}E${r.EpisodeNumber ?? "?"} · ${r.NowPlayingItemName}` };
  return { main: r.NowPlayingItemName, sub: null };
}

function MethodBadge({ r, onClick }: { r: PlaybackActivity; onClick: () => void }) {
  const { t } = useTranslation();
  const transcoding = r.PlayMethod?.startsWith("Transcode") || (r.TranscodingInfo && (!r.TranscodingInfo.IsVideoDirect || !r.TranscodingInfo.IsAudioDirect));
  const detail = r.TranscodingInfo
    ? [!r.TranscodingInfo.IsVideoDirect && t("VIDEO"), !r.TranscodingInfo.IsAudioDirect && t("AUDIO")].filter(Boolean).join(" + ")
    : "";
  return (
    <button type="button" onClick={onClick} className="cursor-pointer">
      <Badge variant={transcoding ? "warning" : "success"}>
        {transcoding ? t("TRANSCODE") : r.PlayMethod === "DirectStream" ? t("DIRECT_STREAM") : t("DIRECT")}
        {transcoding && detail && <span className="opacity-70">· {detail}</span>}
      </Badge>
    </button>
  );
}

export function ActivityTable({
  scope,
  prefKey = "PREF_ACTIVITY",
  libraryFilter = false,
  hideColumns = [],
  className,
}: {
  scope: HistoryScope;
  prefKey?: string;
  libraryFilter?: boolean;
  hideColumns?: ColumnId[];
  className?: string;
}) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: config } = useConfig();

  const [size, setSize] = usePref<number>(`${prefKey}_ItemCount`, 25);
  const [streamType, setStreamType] = usePref<string>(`${prefKey}_StreamTypeFilter`, "All");
  const [libFilter, setLibFilter] = usePref<string[]>(`${prefKey}_libraryFilters`, []);
  const [hidden, setHidden] = usePref<ColumnId[]>(`${prefKey}_hiddenColumns`, ["ip", "device"]);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ id: string; desc: boolean }>({ id: "ActivityDateInserted", desc: true });
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [streamRow, setStreamRow] = useState<PlaybackActivity | null>(null);
  const [ip, setIp] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const libs = useQuery({ queryKey: ["libraries"], queryFn: librariesListApi.list, enabled: libraryFilter });

  const filters = useMemo(() => {
    const f: HistoryFilter[] = [];
    if (streamType !== "All") {
      f.push({ field: "PlayMethod", value: config?.IS_JELLYFIN === false ? streamType.replace("Play", "Stream") : streamType });
    }
    if (libraryFilter && libFilter.length) f.push({ field: "ParentId", in: libFilter.join(",") });
    return f;
  }, [streamType, libFilter, libraryFilter, config?.IS_JELLYFIN]);

  const query = {
    page,
    size: Number(size) || 25,
    search: debounced,
    sort: sort.id,
    desc: sort.desc,
    filters,
  };
  const q = useQuery({
    queryKey: ["history", scope, query],
    queryFn: () => fetchHistory(scope, query),
    placeholderData: keepPreviousData,
  });

  const del = useMutation({
    mutationFn: (ids: string[]) => activityApi.delete(ids),
    onSuccess: () => {
      toast.success(t("SUCCESS"));
      setSelected(new Set());
      qc.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const visible = COLUMNS.filter((c) => !hidden.includes(c.id) && !hideColumns.includes(c.id));
  const rows = q.data?.results ?? [];
  const resetPage = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setPage(1);
  };

  const idsOf = (r: PlaybackActivity) => (r.results?.length ? r.results.map((x) => String(x.Id)) : [String(r.Id)]);
  const isSelected = (r: PlaybackActivity) => idsOf(r).every((id) => selected.has(id));
  const toggle = (r: PlaybackActivity, on: boolean) => {
    const next = new Set(selected);
    idsOf(r).forEach((id) => (on ? next.add(id) : next.delete(id)));
    setSelected(next);
  };
  const allSelected = rows.length > 0 && rows.every(isSelected);

  const toggleSort = (id: string) =>
    setSort((s) => (s.id === id ? { id, desc: !s.desc } : { id, desc: true }));

  const cell = (c: ColumnId, r: PlaybackActivity, sub = false) => {
    switch (c) {
      case "user":
        return (
          <Link to={`/users/${r.UserId}`} className="flex items-center gap-2 hover:underline">
            {!sub && <UserAvatar id={r.UserId} name={r.UserName} className="size-6 text-[9px]" />}
            <span className="truncate">{r.UserName}</span>
          </Link>
        );
      case "ip":
        return r.RemoteEndPoint ? (
          <button type="button" className="cursor-pointer font-mono text-xs hover:text-primary" onClick={() => setIp(r.RemoteEndPoint!)}>
            {r.RemoteEndPoint}
          </button>
        ) : (
          "—"
        );
      case "title": {
        const { main, sub: s } = titleOf(r);
        return (
          <Link to={`/libraries/item/${r.EpisodeId || r.NowPlayingItemId}`} className="block min-w-0 hover:underline">
            <span className="block truncate font-medium">{main}</span>
            {s && <span className="block truncate text-xs text-muted-foreground">{s}</span>}
          </Link>
        );
      }
      case "client":
        return <span className="truncate">{r.Client}</span>;
      case "device":
        return <span className="truncate">{r.DeviceName}</span>;
      case "method":
        return <MethodBadge r={r} onClick={() => setStreamRow(r)} />;
      case "date":
        return <span className="whitespace-nowrap tabular text-muted-foreground">{formatDateTime(r.ActivityDateInserted)}</span>;
      case "duration":
        return <span className="tabular">{formatDuration(r.PlaybackDuration)}</span>;
      case "plays":
        return sub ? null : <span className="tabular">{formatNumber(r.TotalPlays ?? 1)}</span>;
    }
  };

  const libLabel =
    libFilter.length === 0 ? t("ALL") : libFilter.length === 1 ? libs.data?.find((l) => l.Id === libFilter[0])?.Name ?? "1" : `${libFilter.length}`;

  return (
    <Card className={cn("overflow-hidden", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b p-3">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t("SEARCH")}
            className="h-8 pl-8"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground">
              <X className="size-4" />
            </button>
          )}
        </div>

        <Select value={streamType} onValueChange={resetPage(setStreamType)}>
          <SelectTrigger className="h-8 w-auto gap-2">
            <Filter className="size-3.5 opacity-60" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STREAM_TYPES.map((s) => (
              <SelectItem key={s} value={s}>
                {s === "All" ? t("ALL") : s === "Transcode" ? t("TRANSCODE") : s === "DirectPlay" ? t("SESSIONS.DIRECT_PLAY") : t("DIRECT_STREAM")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {libraryFilter && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8">
                <LibraryIcon />
                <span className="max-w-32 truncate">{libLabel}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
              <DropdownMenuLabel>{t("LIBRARIES")}</DropdownMenuLabel>
              <DropdownMenuItem onSelect={(e) => (e.preventDefault(), resetPage(setLibFilter)([]))}>{t("ALL")}</DropdownMenuItem>
              <DropdownMenuSeparator />
              {libs.data?.map((l) => (
                <DropdownMenuCheckboxItem
                  key={l.Id}
                  checked={libFilter.includes(l.Id)}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(on) =>
                    resetPage(setLibFilter)(on ? [...libFilter, l.Id] : libFilter.filter((x) => x !== l.Id))
                  }
                >
                  {l.Name}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-sm" className="size-8" aria-label={t("WS.COLUMNS")}>
              <Columns3 />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t("WS.COLUMNS")}</DropdownMenuLabel>
            {COLUMNS.filter((c) => !hideColumns.includes(c.id)).map((c) => (
              <DropdownMenuCheckboxItem
                key={c.id}
                checked={!hidden.includes(c.id)}
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(on) => setHidden(on ? hidden.filter((h) => h !== c.id) : [...hidden, c.id])}
              >
                {t(c.label)}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {selected.size > 0 && (
          <Button variant="destructive" size="sm" className="h-8" onClick={() => setConfirmDelete(true)}>
            <Trash2 />
            {t("DELETE")} ({selected.size})
          </Button>
        )}
      </div>

      {/* Table */}
      {q.isError ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} className="m-4" />
      ) : (
        <div className={cn("transition-opacity", q.isFetching && !q.isPending && "opacity-60")}>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-8 pr-0">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={(on) => rows.forEach((r) => toggle(r, !!on))}
                    aria-label={t("ACTIVITY_TABLE.TOGGLE_SELECT_ALL")}
                  />
                </TableHead>
                <TableHead className="w-8 px-0" />
                {visible.map((c) => (
                  <TableHead key={c.id} className={c.className}>
                    {c.sort ? (
                      <SortHeader label={t(c.label)} active={sort.id === c.sort} desc={sort.desc} onClick={() => toggleSort(c.sort!)} />
                    ) : (
                      t(c.label)
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {q.isPending
                ? Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={visible.length + 2}>
                        <Skeleton className="h-6" />
                      </TableCell>
                    </TableRow>
                  ))
                : rows.map((r) => {
                    const key = String(r.Id);
                    const canExpand = (r.results?.length ?? 0) > 1;
                    const open = expanded.has(key);
                    return (
                      <Fragment key={key}>
                        <TableRow data-state={isSelected(r) ? "selected" : undefined}>
                          <TableCell className="pr-0">
                            <Checkbox checked={isSelected(r)} onCheckedChange={(on) => toggle(r, !!on)} aria-label={t("ACTIVITY_TABLE.TOGGLE_SELECT_ROW")} />
                          </TableCell>
                          <TableCell className="px-0">
                            {canExpand && (
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="size-6"
                                aria-label={open ? t("ACTIVITY_TABLE.COLLAPSE") : t("ACTIVITY_TABLE.EXPAND")}
                                onClick={() => {
                                  const n = new Set(expanded);
                                  if (open) n.delete(key);
                                  else n.add(key);
                                  setExpanded(n);
                                }}
                              >
                                <ChevronRight className={cn("transition-transform", open && "rotate-90")} />
                              </Button>
                            )}
                          </TableCell>
                          {visible.map((c) => (
                            <TableCell key={c.id} className={cn("max-w-72", c.className)}>
                              {cell(c.id, r)}
                            </TableCell>
                          ))}
                        </TableRow>
                        {open &&
                          r.results!.map((s) => (
                            <TableRow key={`${key}-${s.Id}`} className="bg-muted/30 text-[13px]">
                              <TableCell className="pr-0">
                                <Checkbox checked={selected.has(String(s.Id))} onCheckedChange={(on) => toggle(s, !!on)} />
                              </TableCell>
                              <TableCell className="px-0" />
                              {visible.map((c) => (
                                <TableCell key={c.id} className={cn("max-w-72", c.className)}>
                                  {cell(c.id, s, true)}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                      </Fragment>
                    );
                  })}
            </TableBody>
          </Table>
          {!q.isPending && rows.length === 0 && (
            <EmptyState title={t("ERROR_MESSAGES.NO_ACTIVITY")} className="m-4 border-none" />
          )}
        </div>
      )}

      <div className="border-t px-3">
        <Pagination
          page={page}
          pages={q.data?.pages ?? 1}
          size={Number(size) || 25}
          onPage={setPage}
          onSize={resetPage(setSize)}
        />
      </div>

      <StreamInfoDialog row={streamRow} onClose={() => setStreamRow(null)} />
      <IpInfoDialog ip={ip} onClose={() => setIp(null)} />
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogTitle>{t("ITEM_INFO.CONFIRM_ACTION")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("PURGE_OPTIONS.PURGE_ACTIVITY")} ({selected.size})
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("CLOSE")}</AlertDialogCancel>
            <AlertDialogAction destructive onClick={() => del.mutate([...selected])}>
              {t("DELETE")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
