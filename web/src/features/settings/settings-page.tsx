import { useEffect } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Activity, DatabaseBackup, KeyRound, Library, ListChecks, ScrollText, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePref } from "@/lib/prefs";
import { ActivityMonitorSection } from "./activity-monitor-section";
import { ApiKeysSection } from "./api-keys-section";
import { BackupsSection } from "./backups-section";
import { GeneralSection } from "./general/general-section";
import { LibrariesSection } from "./libraries-section";
import { LogsSection } from "./logs-section";
import { TasksSection } from "./tasks-section";

const TABS = [
  { id: "general", icon: Settings2, label: "WS.SETTINGS_GENERAL", Component: GeneralSection },
  { id: "tasks", icon: ListChecks, label: "SETTINGS_PAGE.TASKS", Component: TasksSection },
  { id: "activity-monitor", icon: Activity, label: "SETTINGS_PAGE.ACTIVITY_MONITOR", Component: ActivityMonitorSection },
  { id: "libraries", icon: Library, label: "LIBRARIES", Component: LibrariesSection },
  { id: "backups", icon: DatabaseBackup, label: "SETTINGS_PAGE.BACKUPS", Component: BackupsSection },
  { id: "api-keys", icon: KeyRound, label: "SETTINGS_PAGE.API_KEYS", Component: ApiKeysSection },
  { id: "logs", icon: ScrollText, label: "SETTINGS_PAGE.LOGS", Component: LogsSection },
] as const;

type TabId = (typeof TABS)[number]["id"];
const isTab = (v: string | undefined): v is TabId => TABS.some((t) => t.id === v);

export default function SettingsPage() {
  const { t } = useTranslation();
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const [lastTab, setLastTab] = usePref<string>("PREF_SETTINGS_LAST_TAB", "general");

  useEffect(() => {
    if (isTab(tab)) setLastTab(tab);
  }, [tab, setLastTab]);

  if (!isTab(tab)) return <Navigate to={`/settings/${isTab(lastTab) ? lastTab : "general"}`} replace />;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col">
      <PageHeader title={t("SETTINGS_PAGE.SETTINGS")} description={t("WS.SETTINGS_DESCRIPTION")} />
      <Tabs value={tab} onValueChange={(v) => navigate(`/settings/${v}`)}>
        <TabsList className="w-full justify-start sm:w-auto">
          {TABS.map(({ id, icon: Icon, label }) => (
            <TabsTrigger key={id} value={id}>
              <Icon />
              {t(label)}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map(({ id, Component }) => (
          <TabsContent key={id} value={id} className="mt-6">
            <Component />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
