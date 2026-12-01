import { io, type Socket } from "socket.io-client";
import { baseUrl } from "./env";
import { getToken, onTokenChange } from "./auth";

let socket: Socket | null = null;

function connect(token: string | null) {
  socket?.disconnect();
  socket = token ? io("/", { path: `${baseUrl}/socket.io`, auth: { token } }) : null;
}

connect(getToken());
const subscribers = new Set<() => void>();
onTokenChange((t) => {
  connect(t);
  subscribers.forEach((s) => s());
});

export function getSocket() {
  return socket;
}

/** Notifies when the underlying socket instance is replaced (login / logout). */
export function onSocketReplaced(cb: () => void) {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}
