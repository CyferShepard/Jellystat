import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api";

export const REPO_URL = "https://github.com/CyferShepard/Jellystat";

export interface VersionInfo {
  current_version: string;
  latest_version: string;
  message: string;
  update_available: boolean;
}

/** Backend memoizes the GitHub check for 5 minutes; poll at the same rate as the old page. */
export function useVersionCheck() {
  return useQuery({
    queryKey: ["checkForUpdates"],
    queryFn: () => get<VersionInfo>("/api/CheckForUpdates"),
    refetchInterval: 300_000,
    staleTime: 300_000,
  });
}
