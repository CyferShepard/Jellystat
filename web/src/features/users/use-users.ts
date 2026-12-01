import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { usersApi, type UserActivitySummary } from "@/api/users";
import { errorMessage } from "@/lib/api";

export type UserRow = UserActivitySummary & { Tracked: boolean };

/** All users with their activity summary + tracking state (refreshes every minute, like the old page). */
export function useUsers() {
  const activity = useQuery({
    queryKey: ["users", "activity"],
    queryFn: usersApi.allActivity,
    refetchInterval: 60_000,
  });
  const untracked = useQuery({ queryKey: ["users", "untracked"], queryFn: usersApi.untracked });

  const rows = useMemo<UserRow[] | undefined>(() => {
    if (!activity.data) return undefined;
    const excluded = new Set(untracked.data ?? []);
    return activity.data.map((u) => ({ ...u, Tracked: !excluded.has(u.UserId) }));
  }, [activity.data, untracked.data]);

  return {
    rows,
    isPending: activity.isPending,
    error: activity.error,
    refetch: () => {
      activity.refetch();
      untracked.refetch();
    },
  };
}

export function useToggleTracked() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: usersApi.toggleTracked,
    onSuccess: (excluded) => {
      qc.setQueryData(["users", "untracked"], excluded);
      toast.success(t("SUCCESS"));
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
}
