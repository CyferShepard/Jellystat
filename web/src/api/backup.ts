import { del, get, http, post } from "@/lib/api";

export interface BackupFile {
  name: string;
  size: number;
  datecreated: string;
}

export interface BackupTable {
  name: string;
  value: string;
  Excluded: boolean;
}

const enc = encodeURIComponent;

export const backupApi = {
  files: () => get<BackupFile[]>("/backup/files"),
  begin: () => get<string>("/backup/beginBackup"),
  restore: (filename: string) => get<string>(`/backup/restore/${enc(filename)}`),
  remove: (filename: string) => del<string>(`/backup/files/${enc(filename)}`),
  download: async (filename: string) => {
    const { data } = await http.get<Blob>(`/backup/files/${enc(filename)}`, { responseType: "blob" });
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
  upload: (file: File, onProgress?: (pct: number) => void) => {
    const fd = new FormData();
    fd.append("file", file);
    return http.post("/backup/upload", fd, {
      onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
    });
  },
  tables: () => get<BackupTable[]>("/api/getBackupTables"),
  toggleTable: (table: string) => post<BackupTable[]>("/api/setExcludedBackupTable", { table }),
};
