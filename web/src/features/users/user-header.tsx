import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { UserAvatar } from "@/components/media/poster";
import type { UserDetails } from "@/api/users";
import { formatDateTime, timeAgo } from "@/lib/format";

export function UserHeader({ user, children }: { user: UserDetails; children?: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="mb-6">
      <Link
        to="/users"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
        {t("USERS")}
      </Link>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar
            id={user.Id}
            name={user.Name}
            hasImage={!!user.PrimaryImageTag}
            className="size-16 text-lg ring-2 ring-border sm:size-20 sm:text-xl"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-semibold tracking-tight">{user.Name}</h1>
              {user.IsAdministrator && (
                <Badge variant="info">
                  <ShieldCheck />
                  {t("WS.ADMINISTRATOR")}
                </Badge>
              )}
            </div>
            {user.LastActivityDate && (
              <p className="mt-1 text-sm text-muted-foreground">
                {t("USERS_PAGE.LAST_SEEN")}:{" "}
                <Tooltip content={formatDateTime(user.LastActivityDate)}>
                  <span>{timeAgo(user.LastActivityDate)}</span>
                </Tooltip>
              </p>
            )}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
