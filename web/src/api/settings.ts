import { del, get, post } from "@/lib/api";

export interface AdminUser {
  Id: string;
  Name: string;
}

export interface PreferredAdmin {
  userid: string;
  username: string;
}

export interface ActivityMonitorSettings {
  activeSessionsInterval: number;
  idleInterval: number;
}

export interface TrackedLibrary {
  Id: string;
  Name: string;
  CollectionType?: string;
  Tracked: boolean;
  [k: string]: unknown;
}

export interface ApiKey {
  name: string;
  key: string;
}

export interface CredentialsResult {
  isValid: boolean;
  errorMessage: string;
}

export interface LogEntry {
  Id: string;
  Name: string;
  Type: string;
  ExecutionType: string;
  Duration: number | string;
  TimeRun: string;
  Result: string;
  Log: ({ Message?: string; color?: string } | string)[] | null;
}

export const settingsApi = {
  setConfig: (JF_HOST: string, JF_API_KEY: string) => post("/api/setconfig/", { JF_HOST, JF_API_KEY }),
  setExternalUrl: (ExternalUrl: string) => post("/api/setExternalUrl/", { ExternalUrl }),
  adminUsers: () => get<AdminUser[]>("/proxy/getAdminUsers"),
  setPreferredAdmin: (userid: string, username: string) => post("/api/setPreferredAdmin/", { userid, username }),
  setRequireLogin: (REQUIRE_LOGIN: boolean) => post("/api/setRequireLogin", { REQUIRE_LOGIN }),
  /** Passwords must already be SHA3-hashed. */
  updateCredentials: (username: string, current_password?: string, new_password?: string) =>
    post<CredentialsResult>("/api/updateCredentials", { username, current_password, new_password }),

  activityMonitor: () => get<ActivityMonitorSettings>("/api/getActivityMonitorSettings"),
  setActivityMonitor: (s: ActivityMonitorSettings) => post<ActivityMonitorSettings>("/api/setActivityMonitorSettings", s),

  trackedLibraries: async () => {
    const data = await get<TrackedLibrary[] | { error: string }>("/api/TrackedLibraries");
    if (!Array.isArray(data)) throw new Error(data?.error ?? "Unable to load libraries");
    return data;
  },
  toggleExcludedLibrary: (libraryID: string) => post("/api/setExcludedLibraries", { libraryID }),

  apiKeys: () => get<ApiKey[]>("/api/keys"),
  addApiKey: (name: string) => post<ApiKey[]>("/api/keys/", { name }),
  deleteApiKey: (key: string) => del<string>("/api/keys", { key }),

  logs: () => get<LogEntry[]>("/logs/getLogs"),
};
