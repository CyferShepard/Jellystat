import Axios, { AxiosError } from "axios";
import { baseUrl } from "./env";
import { getToken, setToken } from "./auth";

export const http = Axios.create({ baseURL: baseUrl });

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

http.interceptors.response.use(
  (r) => r,
  (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url ?? "";
    if ((status === 401 || status === 403) && !url.startsWith("/auth/")) {
      setToken(null);
    }
    return Promise.reject(error);
  },
);

export async function get<T = any>(url: string, params?: Record<string, unknown>) {
  const { data } = await http.get<T>(url, { params });
  return data;
}

export async function post<T = any>(url: string, body?: unknown, params?: Record<string, unknown>) {
  const { data } = await http.post<T>(url, body ?? {}, { params });
  return data;
}

export async function del<T = any>(url: string, body?: unknown) {
  const { data } = await http.delete<T>(url, { data: body });
  return data;
}

/** Extracts a human-readable message from an axios error. */
export function errorMessage(err: unknown): string {
  const e = err as AxiosError<any>;
  const d = e?.response?.data;
  if (typeof d === "string" && d) return d;
  if (d?.errorMessage) return d.errorMessage;
  if (d?.message) return d.message;
  if (d?.error) return typeof d.error === "string" ? d.error : JSON.stringify(d.error);
  return e?.message ?? String(err);
}
