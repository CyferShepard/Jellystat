import type { AxiosError } from "axios";
import i18n from "@/lib/i18n";

export function authError(err: unknown, unauthorizedKey = "ERROR_MESSAGES.INVALID_LOGIN") {
  const e = err as AxiosError<any>;
  const status = e?.response?.status;
  if (e?.code === "ERR_NETWORK" || !status) return i18n.t("WS.BACKEND_UNREACHABLE");
  if (status === 401) return i18n.t(unauthorizedKey).replace("{STATUS}", String(status));
  if (status === 404) return i18n.t("ERROR_MESSAGES.INVALID_URL").replace("{STATUS}", String(status));
  const d = e.response?.data;
  return d?.errorMessage || (typeof d === "string" && d) || `Error: ${status}`;
}
