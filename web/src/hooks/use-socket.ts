import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getSocket, onSocketReplaced } from "@/lib/socket";
import type { SocketMessage } from "@/api/types";

export const SOCKET_TASKS = [
  "PlaybackSyncTask",
  "PartialSyncTask",
  "FullSyncTask",
  "BackupTask",
  "TaskError",
  "GeneralAlert",
] as const;

/** Subscribe to a socket.io event; re-subscribes when the socket is replaced (login/logout). */
export function useSocketEvent<T = unknown>(event: string, handler: (msg: T) => void) {
  const ref = useRef(handler);
  ref.current = handler;
  const [, force] = useState(0);
  useEffect(() => onSocketReplaced(() => force((n) => n + 1)), []);
  const socket = getSocket();
  useEffect(() => {
    if (!socket) return;
    const h = (m: T) => ref.current(m);
    socket.on(event, h);
    return () => {
      socket.off(event, h);
    };
  }, [socket, event]);
}

function text(m: SocketMessage | string) {
  return typeof m === "string" ? m : (m?.message ?? "");
}

/** Mirrors backend task progress messages into toasts (one live toast per task). */
export function useTaskToasts() {
  const ids = useRef<Record<string, string | number>>({});

  const handle = (task: string) => (m: SocketMessage | string) => {
    const type = typeof m === "string" ? "Update" : m?.type;
    const msg = text(m);
    if (!msg) return;
    const id = ids.current[task] ?? `task-${task}`;
    ids.current[task] = id;
    if (type === "Error") toast.error(msg, { id, duration: 8000 });
    else if (type === "Success") {
      toast.success(msg, { id, duration: 5000 });
      delete ids.current[task];
    } else toast.loading(msg, { id, duration: 15000 });
  };

  useSocketEvent("PlaybackSyncTask", handle("PlaybackSyncTask"));
  useSocketEvent("PartialSyncTask", handle("PartialSyncTask"));
  useSocketEvent("FullSyncTask", handle("FullSyncTask"));
  useSocketEvent("BackupTask", handle("BackupTask"));
  useSocketEvent("TaskError", handle("TaskError"));
  useSocketEvent("GeneralAlert", handle("GeneralAlert"));
}
