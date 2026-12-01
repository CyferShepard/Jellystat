import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/layout/page-header";
import { RecentlyAdded } from "@/components/media/recently-added";
import { LiveSessions } from "./live-sessions";
import { WatchStats } from "./watch-stats";
import { LibraryOverview } from "./library-overview";

export default function HomePage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-10">
      <PageHeader title={t("MENU_TABS.HOME")} description={t("WS.HOME_DESCRIPTION")} className="mb-0" />
      <LiveSessions />
      <RecentlyAdded />
      <WatchStats />
      <LibraryOverview />
    </div>
  );
}
