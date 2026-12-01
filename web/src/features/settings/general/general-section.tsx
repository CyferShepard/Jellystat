import { ExternalUrlCard } from "./external-url-card";
import { PreferencesCard } from "./preferences-card";
import { SecurityCard } from "./security-card";
import { ServerCard } from "./server-card";

export function GeneralSection() {
  return (
    <div className="flex flex-col gap-6">
      <ServerCard />
      <ExternalUrlCard />
      <PreferencesCard />
      <SecurityCard />
    </div>
  );
}
