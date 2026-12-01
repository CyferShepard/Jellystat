import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CheckCircle2, CircleAlert, Loader2, Play, Square } from "lucide-react";
import { TASKS, TASK_INTERVALS, tasksApi, type TaskDef, type TaskSettings, type TaskState } from "@/api/tasks";
import type { SocketMessage } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useSocketEvent } from "@/hooks/use-socket";
import { errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SettingsCard } from "./settings-ui";

interface TaskProgress {
  type: string;
  message: string;
  pct?: number;
}

function parseProgress(m: SocketMessage | string): TaskProgress | null {
  const message = typeof m === "string" ? m : (m?.message ?? "");
  if (!message) return null;
  const type = typeof m === "string" ? "Update" : (m?.type ?? "Update");
  const match = /(\d+(?:\.\d+)?)%\s*$/.exec(message);
  return { type, message, pct: match ? Number(match[1]) : undefined };
}

export function TasksSection() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [states, setStates] = useState<TaskState[] | null>(null);
  const [progress, setProgress] = useState<Record<string, TaskProgress>>({});

  useSocketEvent<TaskState[]>("task-list", (data) => {
    if (Array.isArray(data)) setStates(data);
  });
  const onProgress = (event: TaskDef["event"]) => (m: SocketMessage | string) => {
    const p = parseProgress(m);
    if (p) setProgress((prev) => ({ ...prev, [event]: p }));
  };
  useSocketEvent("PartialSyncTask", onProgress("PartialSyncTask"));
  useSocketEvent("FullSyncTask", onProgress("FullSyncTask"));
  useSocketEvent("PlaybackSyncTask", onProgress("PlaybackSyncTask"));
  useSocketEvent("BackupTask", onProgress("BackupTask"));

  const settings = useQuery({ queryKey: ["settings", "tasks"], queryFn: tasksApi.settings });

  const saveInterval = useMutation({
    mutationFn: ({ name, value }: { name: string; value: number }) => tasksApi.setInterval(name.replace(/ /g, ""), value),
    onSuccess: (data) => {
      qc.setQueryData<TaskSettings>(["settings", "tasks"], data);
      toast.success(t("SETTINGS_SAVED"));
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <SettingsCard title={t("SETTINGS_PAGE.TASKS")} description={t("WS.SETTINGS_TASKS_DESCRIPTION")} contentClassName="gap-0 p-0">
      <ul className="divide-y border-t">
        {TASKS.map((task) => (
          <TaskRow
            key={task.name}
            task={task}
            state={states?.find((s) => s.task === task.name)}
            connected={states !== null}
            progress={progress[task.event]}
            interval={settings.data?.[task.name]?.Interval ?? 15}
            intervalLoading={settings.isPending}
            onInterval={(value) => saveInterval.mutate({ name: task.name, value })}
          />
        ))}
      </ul>
    </SettingsCard>
  );
}

function TaskRow({
  task,
  state,
  connected,
  progress,
  interval,
  intervalLoading,
  onInterval,
}: {
  task: TaskDef;
  state: TaskState | undefined;
  connected: boolean;
  progress: TaskProgress | undefined;
  interval: number;
  intervalLoading: boolean;
  onInterval: (v: number) => void;
}) {
  const { t } = useTranslation();
  const start = useMutation({
    mutationFn: () => tasksApi.start(task.link),
    onError: (e) => toast.error(errorMessage(e)),
  });
  const stop = useMutation({
    mutationFn: () => tasksApi.stop(task.name),
    onSuccess: (msg) => toast.success(typeof msg === "string" ? msg : t("STOP")),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const running = state?.running ?? false;
  const showProgress = progress && (running || progress.type === "Error" || progress.type === "Success");

  return (
    <li className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:gap-6">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">{t(task.descriptionKey)}</span>
          <Badge variant="secondary">{t(`TASK_TYPE.${task.type}`)}</Badge>
          {running && (
            <Badge variant="info">
              <Loader2 className="animate-spin" />
              {t("WS.RUNNING")}
            </Badge>
          )}
        </div>
        {showProgress && (
          <div className="mt-2 flex flex-col gap-1.5">
            <p
              className={cn(
                "flex items-center gap-1.5 truncate text-xs",
                progress.type === "Error" ? "text-danger" : progress.type === "Success" ? "text-success" : "text-muted-foreground",
              )}
            >
              {progress.type === "Error" && <CircleAlert className="size-3.5 shrink-0" />}
              {progress.type === "Success" && <CheckCircle2 className="size-3.5 shrink-0" />}
              <span className="truncate">{progress.message}</span>
            </p>
            {running && progress.pct !== undefined && <Progress value={progress.pct} className="max-w-md" />}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        {task.type === "JOB" && (
          <div className="w-40">
            {intervalLoading ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              <Select value={String(interval)} onValueChange={(v) => onInterval(Number(v))}>
                <SelectTrigger className="h-8" aria-label={t("SETTINGS_PAGE.INTERVAL")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TASK_INTERVALS.map((i) => (
                    <SelectItem key={i.value} value={String(i.value)}>
                      {t(i.key)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}
        {running ? (
          <Button variant="destructive" size="sm" className="w-24" disabled={stop.isPending} onClick={() => stop.mutate()}>
            <Square />
            {t("STOP")}
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-24"
            disabled={!connected || start.isPending}
            onClick={() => start.mutate()}
          >
            {start.isPending ? <Loader2 className="animate-spin" /> : <Play />}
            {t("START")}
          </Button>
        )}
      </div>
    </li>
  );
}
