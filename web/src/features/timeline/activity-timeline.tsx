import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Library as LibraryIcon, ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import { EmptyState, ErrorState } from "@/components/states";
import { UserAvatar } from "@/components/media/poster";
import { timelineApi } from "@/api/timeline";
import { usersApi } from "@/api/users";
import { usePref } from "@/lib/prefs";
import { migrateRawPref } from "./helpers";
import { TimelineList } from "./timeline-list";

const USER_KEY = "PREF_ACTIVITY_TIMELINE_selectedUser";
const LIBS_KEY = "PREF_ACTIVITY_TIMELINE_selectedLibraries";
migrateRawPref(USER_KEY);

/**
 * Timeline with its filters. When `userId` is given (user detail page) the user selector is hidden.
 * `toolbar` lets the caller render the filters somewhere else (e.g. in the page header).
 */
export function ActivityTimeline({
  userId: preselectedUser,
  renderToolbar,
}: {
  userId?: string;
  renderToolbar?: (toolbar: React.ReactNode) => React.ReactNode;
}) {
  const { t } = useTranslation();
  const [storedUser, setStoredUser] = usePref<string | number>(USER_KEY, "");
  // null = never chosen -> default to every library
  const [storedLibs, setStoredLibs] = usePref<string[] | null>(LIBS_KEY, null);

  const users = useQuery({
    queryKey: ["users", "activity"],
    queryFn: usersApi.allActivity,
    enabled: !preselectedUser,
  });
  const libs = useQuery({ queryKey: ["libraryMetadata"], queryFn: timelineApi.libraries });

  const userList = users.data ?? [];
  const userId =
    preselectedUser ??
    (userList.some((u) => u.UserId === String(storedUser))
      ? String(storedUser)
      : (userList[0]?.UserId ?? ""));
  const allLibIds = (libs.data ?? []).map((l) => l.Id);
  const selectedLibs = Array.isArray(storedLibs)
    ? storedLibs.filter((id) => allLibIds.includes(id))
    : allLibIds;

  const libLabel =
    selectedLibs.length === allLibIds.length
      ? t("ALL")
      : selectedLibs.length === 1
        ? (libs.data?.find((l) => l.Id === selectedLibs[0])?.Name ?? "1")
        : `${selectedLibs.length} / ${allLibIds.length}`;

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2">
      {!preselectedUser && (
        <Select value={userId} onValueChange={setStoredUser} disabled={!userList.length}>
          <SelectTrigger className="h-8 w-auto min-w-40 gap-2" aria-label={t("USER")}>
            <SelectValue placeholder={t("USER")} />
          </SelectTrigger>
          <SelectContent>
            {userList.map((u) => (
              <SelectItem key={u.UserId} value={u.UserId}>
                <span className="flex items-center gap-2">
                  <UserAvatar
                    id={u.UserId}
                    name={u.UserName}
                    hasImage={!!u.PrimaryImageTag}
                    className="size-5 text-[9px]"
                  />
                  {u.UserName}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8" disabled={!libs.data}>
            <LibraryIcon />
            <span className="max-w-36 truncate">{libLabel}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
          <DropdownMenuLabel>{t("LIBRARIES")}</DropdownMenuLabel>
          <DropdownMenuItem
            onSelect={(e) => {
              e.preventDefault();
              setStoredLibs(selectedLibs.length > 0 ? [] : allLibIds);
            }}
          >
            {t("ACTIVITY_TABLE.TOGGLE_SELECT_ALL")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {libs.data?.map((l) => (
            <DropdownMenuCheckboxItem
              key={l.Id}
              checked={selectedLibs.includes(l.Id)}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={(on) =>
                setStoredLibs(on ? [...selectedLibs, l.Id] : selectedLibs.filter((x) => x !== l.Id))
              }
            >
              {l.Name}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  const error = users.error ?? libs.error;
  const loading = libs.isPending || (!preselectedUser && users.isPending);

  let body: React.ReactNode;
  if (error) body = <ErrorState error={error} onRetry={() => (users.refetch(), libs.refetch())} />;
  else if (loading)
    body = (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  else if (!userId) body = <EmptyState title={t("WS.NO_USERS_FOUND")} />;
  else if (!allLibIds.length) body = <EmptyState title={t("ERROR_MESSAGES.NO_ACTIVITY")} />;
  else if (!selectedLibs.length)
    body = (
      <EmptyState
        icon={ListFilter}
        title={t("WS.SELECT_LIBRARIES")}
        description={t("WS.SELECT_LIBRARIES_DESCRIPTION")}
      />
    );
  else body = <TimelineList userId={userId} libraries={selectedLibs} />;

  return (
    <>
      {renderToolbar ? renderToolbar(toolbar) : <div className="mb-4 flex justify-end">{toolbar}</div>}
      {body}
    </>
  );
}
