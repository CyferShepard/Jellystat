import { BackupFilesCard } from "./backup-files-card";
import { BackupTablesCard } from "./backup-tables-card";

export function BackupsSection() {
  return (
    <div className="flex flex-col gap-6">
      <BackupFilesCard />
      <BackupTablesCard />
    </div>
  );
}
