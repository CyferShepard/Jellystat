import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api";
import type { AppConfig } from "@/api/types";

export function useConfig() {
  return useQuery({
    queryKey: ["config"],
    queryFn: () => get<AppConfig>("/api/getconfig"),
    staleTime: 5 * 60_000,
  });
}

/** "Jellyfin" or "Emby" depending on the configured server. */
export function useServerName() {
  const { data } = useConfig();
  return data?.IS_JELLYFIN === false ? "Emby" : "Jellyfin";
}
