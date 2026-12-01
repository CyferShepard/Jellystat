import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Archive } from "lucide-react";
import { Poster } from "@/components/media/poster";
import { cn } from "@/lib/utils";

/** Poster tile used for library items, seasons, episodes and "last watched" entries. */
export function MediaCard({
  to,
  imageId,
  fallbackImageId,
  type,
  blurhash,
  archived,
  ratio = "poster",
  title,
  subtitle,
  meta,
  badge,
  className,
}: {
  to: string;
  imageId: string;
  fallbackImageId?: string | null;
  type?: string;
  blurhash?: string | null;
  archived?: boolean;
  ratio?: "poster" | "square" | "wide";
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  badge?: React.ReactNode;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <Link to={to} className={cn("group min-w-0", className)}>
      <div className="relative">
        <Poster
          id={archived ? null : imageId}
          fallbackId={archived ? null : fallbackImageId}
          type={type}
          blurhash={blurhash}
          ratio={ratio}
          width={ratio === "wide" ? 480 : 300}
          className={cn(
            "ring-1 ring-border transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-xl",
            archived && "opacity-70",
          )}
        />
        {archived && (
          <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-md bg-background/85 px-1.5 py-0.5 text-[10px] font-medium text-warning shadow backdrop-blur">
            <Archive className="size-3" />
            {t("ARCHIVED")}
          </span>
        )}
        {badge && (
          <span className="absolute bottom-1.5 right-1.5 rounded-md bg-background/85 px-1.5 py-0.5 text-[10px] font-medium tabular shadow backdrop-blur">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2 truncate text-sm font-medium group-hover:underline">{title}</p>
      {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
      {meta && <div className="truncate text-xs text-muted-foreground">{meta}</div>}
    </Link>
  );
}

export const posterGrid = "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8";
export const wideGrid = "grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5";
