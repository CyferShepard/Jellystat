import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/layout/page-header";
import { ActivityTable } from "@/components/activity/activity-table";

export default function ActivityPage() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t("MENU_TABS.ACTIVITY")} description={t("WS.ACTIVITY_DESCRIPTION")} />
      <ActivityTable scope={{ kind: "all" }} libraryFilter />
    </>
  );
}
