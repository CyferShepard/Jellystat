import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, Users as UsersIcon, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/data-table/pagination";
import { SortHeader } from "@/components/data-table/sort-header";
import { EmptyState, ErrorState } from "@/components/states";
import { usePref } from "@/lib/prefs";
import { formatNumber } from "@/lib/format";
import { useUsers, type UserRow } from "./use-users";
import { UserTableRow } from "./user-table-row";

type SortId =
  "UserName" | "Tracked" | "LastWatched" | "LastClient" | "TotalPlays" | "TotalWatchTime" | "LastSeen";

const COLUMNS: { id: SortId; label: string; className?: string }[] = [
  { id: "UserName", label: "USER" },
  { id: "Tracked", label: "LIBRARY_CARD.TRACKED" },
  { id: "LastWatched", label: "LAST_WATCHED", className: "min-w-56" },
  { id: "LastClient", label: "USERS_PAGE.LAST_CLIENT" },
  { id: "TotalPlays", label: "UNITS.PLAYS", className: "text-right" },
  { id: "TotalWatchTime", label: "WATCH_TIME", className: "text-right" },
  { id: "LastSeen", label: "USERS_PAGE.LAST_SEEN" },
];

function sortValue(r: UserRow, id: SortId): string | number | null {
  switch (id) {
    case "TotalPlays":
      return Number(r.TotalPlays ?? 0);
    case "TotalWatchTime":
      return Number(r.TotalWatchTime ?? 0);
    case "Tracked":
      return r.Tracked ? 1 : 0;
    case "LastSeen":
      return r.LastActivityDate ? new Date(r.LastActivityDate).getTime() : null;
    default:
      return r[id]?.toLowerCase() ?? null;
  }
}

function compare(a: UserRow, b: UserRow, id: SortId, desc: boolean) {
  const va = sortValue(a, id);
  const vb = sortValue(b, id);
  // Users without a value (never watched) always go last.
  if (va === null || vb === null) return va === vb ? 0 : va === null ? 1 : -1;
  const r = va < vb ? -1 : va > vb ? 1 : 0;
  return desc ? -r : r;
}

export default function UsersPage() {
  const { t } = useTranslation();
  const { rows, isPending, error, refetch } = useUsers();
  const [size, setSize] = usePref<number>("PREF_USERS_ItemCount", 10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  // Default: most recently seen first.
  const [sort, setSort] = useState<{ id: SortId; desc: boolean }>({ id: "LastSeen", desc: true });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (rows ?? []).filter(
      (r) => !q || r.UserName.toLowerCase().includes(q) || (r.LastWatched ?? "").toLowerCase().includes(q),
    );
    return [...list].sort((a, b) => compare(a, b, sort.id, sort.desc));
  }, [rows, search, sort]);

  const pageSize = Number(size) || 10;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  const toggleSort = (id: SortId) =>
    setSort((s) =>
      s.id === id
        ? { id, desc: !s.desc }
        : { id, desc: id !== "UserName" && id !== "LastClient" && id !== "LastWatched" },
    );

  return (
    <div>
      <PageHeader
        title={t("USERS_PAGE.ALL_USERS")}
        description={rows ? `${formatNumber(rows.length)} ${t("USERS").toLowerCase()}` : undefined}
      />
      {error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b p-3">
            <div className="relative min-w-48 flex-1 sm:max-w-sm">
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
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground"
                  aria-label={t("CLOSE")}
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            {rows && (
              <Badge variant="secondary" className="ml-auto">
                {formatNumber(rows.filter((r) => !r.Tracked).length)} {t("WS.UNTRACKED").toLowerCase()}
              </Badge>
            )}
          </div>

          {isPending ? (
            <div className="flex flex-col gap-2 p-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={UsersIcon} title={t("WS.NO_USERS_FOUND")} className="m-3" />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {COLUMNS.map((c) => (
                    <TableHead key={c.id} className={c.className}>
                      <SortHeader
                        label={t(c.label)}
                        active={sort.id === c.id}
                        desc={sort.desc}
                        onClick={() => toggleSort(c.id)}
                      />
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((r) => (
                  <UserTableRow key={r.UserId} row={r} />
                ))}
              </TableBody>
            </Table>
          )}

          {!isPending && filtered.length > 0 && (
            <div className="border-t px-3">
              <Pagination
                page={current}
                pages={pages}
                size={pageSize}
                onPage={setPage}
                onSize={(s) => {
                  setSize(s);
                  setPage(1);
                }}
                extra={
                  <span className="tabular">
                    {formatNumber(filtered.length)} {t("USERS").toLowerCase()} ·
                  </span>
                }
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
