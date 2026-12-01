declare global {
  interface Window {
    env?: Record<string, string | undefined>;
  }
}

function normalize(url: string) {
  let u = url.trim();
  if (!u) return "";
  if (!u.startsWith("/")) u = "/" + u;
  if (u.endsWith("/")) u = u.slice(0, -1);
  return u;
}

/** Base path the app is served under (e.g. "/jellystat"), without trailing slash. */
export const baseUrl = window.env?.JS_BASE_URL ? normalize(window.env.JS_BASE_URL) : "";

export const withBase = (path: string) => `${baseUrl}${path.startsWith("/") ? path : "/" + path}`;
