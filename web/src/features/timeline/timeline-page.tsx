import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/layout/page-header";
import { ActivityTimeline } from "./activity-timeline";

export default function TimelinePage() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-3xl">
      <ActivityTimeline
        renderToolbar={(toolbar) => (
          <PageHeader
            title={t("TIMELINE_PAGE.TIMELINE")}
            description={t("WS.TIMELINE_DESCRIPTION")}
            actions={toolbar}
          />
        )}
      />
    </div>
  );
}
