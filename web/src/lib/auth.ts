const TOKEN_KEY = "token";
type Listener = (token: string | null) => void;
const listeners = new Set<Listener>();

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem("config");
    }
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l(token));
}

export function onTokenChange(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
