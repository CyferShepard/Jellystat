import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Poster, UserAvatar } from "@/components/media/poster";
import { backdropImage } from "@/lib/images";
import { cn } from "@/lib/utils";

export interface RankRow {
  key: string;
  label: string;
  /** Numeric value used for ranking bars (or any node when not numeric). */
  value: React.ReactNode;
  /** Optional formatted text shown instead of `value`. */
  display?: React.ReactNode;
  to?: string;
  sub?: React.ReactNode;
}

/** Ranked "top 5" card used for most viewed / most popular / clients / users etc. */
export function RankCard({
  title,
  icon: Icon,
  rows,
  loading,
  unit,
  hero,
  className,
}: {
  title: string;
  icon: LucideIcon;
  rows: RankRow[] | undefined;
  loading?: boolean;
  unit?: string;
  hero?: { kind: "item"; id: string; blurhash?: string | null } | { kind: "user"; id: string; name: string };
  className?: string;
}) {
  const max = Math.max(1, ...(rows ?? []).map((r) => (typeof r.value === "number" ? r.value : 0)));

  return (
    <Card className={cn("group relative flex overflow-hidden", className)}>
      {hero?.kind === "item" && (
        <>
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center opacity-[0.07] blur-xl"
            style={{ backgroundImage: `url(${backdropImage(hero.id, { width: 600, quality: 40 })})` }}
          />
          <Link to={`/libraries/item/${hero.id}`} className="relative hidden w-28 shrink-0 p-3 pr-0 sm:block">
            <Poster id={hero.id} blurhash={hero.blurhash} width={240} className="shadow-lg" />
          </Link>
        </>
      )}
      <div className="relative flex min-w-0 flex-1 flex-col p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Icon className="size-4 text-primary" />
            <span className="truncate">{title}</span>
          </div>
          {unit && <span className="text-[11px] text-muted-foreground">{unit}</span>}
        </div>
        {loading ? (
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-5" />
            ))}
          </div>
        ) : (
          <ol className="flex flex-col gap-1.5">
            {rows?.map((r, i) => {
              const pct = typeof r.value === "number" ? (r.value / max) * 100 : 0;
              const content = (
                <>
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 rounded-md bg-primary/10 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                  <span className="relative w-4 shrink-0 text-xs tabular text-muted-foreground">{i + 1}</span>
                  {hero?.kind === "user" && i === 0 && <UserAvatar id={hero.id} name={hero.name} className="relative size-5 text-[9px]" />}
                  <span className="relative min-w-0 flex-1 truncate">{r.label}</span>
                  {r.sub && <span className="relative text-xs text-muted-foreground">{r.sub}</span>}
                  <span className="relative tabular text-sm font-medium">{r.display ?? r.value}</span>
                </>
              );
              const cls = "relative flex items-center gap-2 rounded-md px-2 py-1 text-sm";
              return (
                <li key={r.key}>
                  {r.to ? (
                    <Link to={r.to} className={cn(cls, "hover:bg-muted/60")}>
                      {content}
                    </Link>
                  ) : (
                    <div className={cls}>{content}</div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </Card>
  );
}

/** Big number KPI tile. */
export function KpiCard({
  label,
  value,
  icon: Icon,
  hint,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  hint?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span className="truncate">{label}</span>
        {Icon && <Icon className="size-4" />}
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </Card>
  );
}
