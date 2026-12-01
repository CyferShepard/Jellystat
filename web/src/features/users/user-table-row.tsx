import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Switch } from "@/components/ui/switch";
import { Tooltip } from "@/components/ui/tooltip";
import { TableCell, TableRow } from "@/components/ui/table";
import { UserAvatar } from "@/components/media/poster";
import { formatDateTime, formatDuration, formatNumber, timeAgo } from "@/lib/format";
import { useToggleTracked, type UserRow } from "./use-users";

export function UserTableRow({ row: r }: { row: UserRow }) {
  const { t } = useTranslation();
  const toggle = useToggleTracked();
  const never = <span className="text-muted-foreground">{t("ERROR_MESSAGES.NEVER")}</span>;

  return (
    <TableRow>
      <TableCell>
        <Link
          to={`/users/${r.UserId}`}
          className="flex min-w-36 items-center gap-2.5 font-medium hover:underline"
        >
          <UserAvatar id={r.UserId} name={r.UserName} hasImage={!!r.PrimaryImageTag} className="size-8" />
          <span className="truncate">{r.UserName}</span>
        </Link>
      </TableCell>
      <TableCell>
        <Switch
          checked={r.Tracked}
          disabled={toggle.isPending}
          onCheckedChange={() => toggle.mutate(r.UserId)}
          aria-label={t("LIBRARY_CARD.TRACKED")}
        />
      </TableCell>
      <TableCell className="max-w-72">
        {r.LastWatched ? (
          r.NowPlayingItemId ? (
            <Link to={`/libraries/item/${r.NowPlayingItemId}`} className="block truncate hover:underline">
              {r.LastWatched}
            </Link>
          ) : (
            <span className="block truncate">{r.LastWatched}</span>
          )
        ) : (
          never
        )}
      </TableCell>
      <TableCell className="max-w-56">
        {r.LastClient ? (
          <span className="block truncate">{r.LastClient}</span>
        ) : (
          <span className="text-muted-foreground">{t("ERROR_MESSAGES.N/A")}</span>
        )}
      </TableCell>
      <TableCell className="text-right tabular">{formatNumber(r.TotalPlays ?? 0)}</TableCell>
      <TableCell className="whitespace-nowrap text-right tabular">
        {formatDuration(r.TotalWatchTime ?? 0)}
      </TableCell>
      <TableCell className="whitespace-nowrap">
        {r.LastActivityDate ? (
          <Tooltip content={formatDateTime(r.LastActivityDate)}>
            <span className="text-muted-foreground">{timeAgo(r.LastActivityDate)}</span>
          </Tooltip>
        ) : (
          never
        )}
      </TableCell>
    </TableRow>
  );
}
