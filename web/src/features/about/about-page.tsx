import { useTranslation } from "react-i18next";
import {
  ArrowUpCircle,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  GitBranch,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { LogoMark } from "@/components/layout/logo";
import { ErrorState } from "@/components/states";
import { cn } from "@/lib/utils";
import { REPO_URL, useVersionCheck, type VersionInfo } from "./version";

type Status = "update" | "beta" | "latest" | "unknown";

function statusOf(v: VersionInfo): Status {
  if (v.update_available) return "update";
  if (!v.latest_version || v.latest_version === "N/A") return "unknown";
  if (/beta/i.test(v.message)) return "beta";
  return "latest";
}

function StatusBadge({ status }: { status: Status }) {
  const { t } = useTranslation();
  switch (status) {
    case "update":
      return (
        <Badge variant="info">
          <ArrowUpCircle />
          {t("NEW_VERSION_AVAILABLE")}
        </Badge>
      );
    case "beta":
      return (
        <Badge variant="warning">
          <FlaskConical />
          {t("WS.PRE_RELEASE")}
        </Badge>
      );
    case "latest":
      return (
        <Badge variant="success">
          <CheckCircle2 />
          {t("WS.UP_TO_DATE")}
        </Badge>
      );
    default:
      return (
        <Badge variant="danger">
          <TriangleAlert />
          {t("WS.UPDATE_CHECK_FAILED")}
        </Badge>
      );
  }
}

function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="min-w-0 break-words text-sm font-medium sm:text-right">{children}</span>
    </div>
  );
}

export default function AboutPage() {
  const { t } = useTranslation();
  const q = useVersionCheck();
  const status = q.data ? statusOf(q.data) : null;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t("WS.ABOUT")} description={t("WS.ABOUT_DESCRIPTION")} />
      {q.error ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : (
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center gap-4">
              <LogoMark className="size-12" />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold tracking-tight">WatchStats</p>
                {q.data ? (
                  <p className="tabular text-sm text-muted-foreground">v{q.data.current_version}</p>
                ) : (
                  <Skeleton className="mt-1 h-4 w-16" />
                )}
              </div>
              {status && <StatusBadge status={status} />}
            </div>

            <Separator className="my-5" />

            {q.isPending ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-6" />
                ))}
              </div>
            ) : (
              <div className="divide-y">
                <Row label={t("ABOUT_PAGE.VERSION")}>
                  <span className="tabular">{q.data.current_version}</span>
                </Row>
                <Row label={t("WS.LATEST_VERSION")}>
                  <span className={cn("tabular", q.data.update_available && "text-info")}>
                    {q.data.latest_version || "—"}
                  </span>
                </Row>
                <Row label={t("ABOUT_PAGE.UPDATE_AVAILABLE")}>
                  <span className={cn(q.data.update_available ? "text-info" : "text-muted-foreground")}>
                    {q.data.message}
                  </span>
                </Row>
                <Row label={t("ABOUT_PAGE.GITHUB")}>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    {REPO_URL.replace("https://", "")}
                    <ExternalLink className="size-3.5" />
                  </a>
                </Row>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {q.data?.update_available && (
                <Button asChild size="sm">
                  <a href={`${REPO_URL}/releases`} target="_blank" rel="noreferrer">
                    <ArrowUpCircle />
                    {t("WS.VIEW_RELEASES")}
                  </a>
                </Button>
              )}
              <Button asChild size="sm" variant="outline">
                <a href={REPO_URL} target="_blank" rel="noreferrer">
                  <GitBranch />
                  GitHub
                </a>
              </Button>
              <Button size="sm" variant="ghost" onClick={() => q.refetch()} disabled={q.isFetching}>
                <RefreshCw className={cn(q.isFetching && "animate-spin")} />
                {t("WS.CHECK_FOR_UPDATES")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
