import { get, post } from "@/lib/api";

export type TaskName = "PartialJellyfinSync" | "JellyfinSync" | "JellyfinPlaybackReportingPluginSync" | "Backup";

export interface TaskDef {
  name: TaskName;
  /** i18n key for the description */
  descriptionKey: string;
  type: "JOB" | "IMPORT";
  /** Endpoint that starts the task (GET). */
  link: string;
  /** Socket event carrying progress messages for this task. */
  event: "PartialSyncTask" | "FullSyncTask" | "PlaybackSyncTask" | "BackupTask";
}

export const TASKS: TaskDef[] = [
  { name: "PartialJellyfinSync", descriptionKey: "TASK_DESCRIPTION.PartialJellyfinSync", type: "JOB", link: "/sync/beginPartialSync", event: "PartialSyncTask" },
  { name: "JellyfinSync", descriptionKey: "TASK_DESCRIPTION.JellyfinSync", type: "JOB", link: "/sync/beginSync", event: "FullSyncTask" },
  {
    name: "JellyfinPlaybackReportingPluginSync",
    descriptionKey: "TASK_DESCRIPTION.Jellyfin_Playback_Reporting_Plugin_Sync",
    type: "IMPORT",
    link: "/sync/syncPlaybackPluginData",
    event: "PlaybackSyncTask",
  },
  { name: "Backup", descriptionKey: "TASK_DESCRIPTION.Backup", type: "JOB", link: "/backup/beginBackup", event: "BackupTask" },
];

/** Minutes. */
export const TASK_INTERVALS = [
  { value: 15, key: "SETTINGS_PAGE.INTERVALS.15_MIN" },
  { value: 30, key: "SETTINGS_PAGE.INTERVALS.30_MIN" },
  { value: 60, key: "SETTINGS_PAGE.INTERVALS.1_HOUR" },
  { value: 720, key: "SETTINGS_PAGE.INTERVALS.12_HOURS" },
  { value: 1440, key: "SETTINGS_PAGE.INTERVALS.1_DAY" },
  { value: 10080, key: "SETTINGS_PAGE.INTERVALS.1_WEEK" },
];

export type TaskSettings = Partial<Record<string, { Interval?: number }>>;

/** Shape of the `task-list` socket event (emitted every second). */
export interface TaskState {
  task: string;
  name: string;
  running: boolean;
}

export const tasksApi = {
  settings: () => get<TaskSettings>("/api/getTaskSettings"),
  setInterval: (taskname: string, Interval: number) => post<TaskSettings>("/api/setTaskSettings", { taskname, Interval }),
  start: (link: string) => get<string>(link),
  stop: (task: string) => get<string>("/api/stopTask", { task }),
};
