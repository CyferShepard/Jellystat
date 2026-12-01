export interface AppConfig {
  JF_HOST: string;
  APP_USER: string;
  REQUIRE_LOGIN: boolean;
  IS_JELLYFIN: boolean;
  settings: Record<string, any> | null;
}

export interface SocketMessage {
  type?: "Start" | "Update" | "Success" | "Error" | string;
  message?: string;
  [key: string]: unknown;
}
