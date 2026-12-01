import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function Pagination({
  page,
  pages,
  size,
  onPage,
  onSize,
  sizes = [10, 25, 50, 100],
  extra,
}: {
  page: number; // 1-based
  pages: number;
  size: number;
  onPage: (p: number) => void;
  onSize?: (s: number) => void;
  sizes?: number[];
  extra?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const last = Math.max(1, pages);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-3 text-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        {extra}
        {onSize && (
          <Select value={String(size)} onValueChange={(v) => onSize(Number(v))}>
            <SelectTrigger className="h-8 w-[72px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizes.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <div className="flex items-center gap-1">
        <span className="mr-2 tabular text-muted-foreground">
          {page} / {last}
        </span>
        <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => onPage(1)} aria-label={t("TABLE_NAV_BUTTONS.FIRST")}>
          <ChevronsLeft />
        </Button>
        <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t("TABLE_NAV_BUTTONS.PREVIOUS")}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon-sm" disabled={page >= last} onClick={() => onPage(page + 1)} aria-label={t("TABLE_NAV_BUTTONS.NEXT")}>
          <ChevronRight />
        </Button>
        <Button variant="outline" size="icon-sm" disabled={page >= last} onClick={() => onPage(last)} aria-label={t("TABLE_NAV_BUTTONS.LAST")}>
          <ChevronsRight />
        </Button>
      </div>
    </div>
  );
}
