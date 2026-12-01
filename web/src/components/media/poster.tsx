import { useState } from "react";
import { Blurhash } from "react-blurhash";
import { Film, Music, Tv, User as UserIcon, ImageOff, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { itemImage, userImage } from "@/lib/images";

const typeIcon: Record<string, LucideIcon> = {
  Movie: Film,
  Series: Tv,
  Episode: Tv,
  Season: Tv,
  Audio: Music,
  MusicAlbum: Music,
  tvshows: Tv,
  movies: Film,
  music: Music,
};

export function Poster({
  id,
  alt,
  type,
  blurhash,
  ratio = "poster",
  width = 300,
  className,
  src,
  fallbackId,
}: {
  /** Item whose image to try when `id` has none (e.g. series poster for a season). */
  fallbackId?: string | null;
  id?: string | null;
  alt?: string;
  type?: string;
  blurhash?: string | null;
  ratio?: "poster" | "square" | "wide";
  width?: number;
  className?: string;
  src?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [currentId, setCurrentId] = useState(id ?? fallbackId);
  const [failed, setFailed] = useState(!currentId && !src);
  const Icon = (type && typeIcon[type]) || ImageOff;
  const aspect = ratio === "poster" ? "aspect-[2/3]" : ratio === "square" ? "aspect-square" : "aspect-video";

  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-muted", aspect, className)}>
      {blurhash && !loaded && !failed && (
        <Blurhash hash={blurhash} width="100%" height="100%" className="!absolute inset-0" />
      )}
      {!failed && (
        <img
          src={src ?? itemImage(currentId!, { width })}
          alt={alt ?? ""}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (!src && fallbackId && currentId !== fallbackId) setCurrentId(fallbackId);
            else setFailed(true);
          }}
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity duration-300",
            loaded ? "opacity-100" : "opacity-0",
          )}
        />
      )}
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/60">
          <Icon className="size-1/4 max-h-12 max-w-12" />
        </div>
      )}
    </div>
  );
}

export function UserAvatar({
  id,
  name,
  hasImage = true,
  className,
}: {
  id?: string | null;
  name?: string | null;
  hasImage?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(!id || !hasImage);
  const initials = (name ?? "?").trim().slice(0, 2).toUpperCase();
  return (
    <div
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-xs font-semibold text-primary",
        className,
      )}
    >
      {!failed ? (
        <img src={userImage(id!)} alt={name ?? ""} className="size-full object-cover" onError={() => setFailed(true)} />
      ) : name ? (
        initials
      ) : (
        <UserIcon className="size-1/2" />
      )}
    </div>
  );
}
