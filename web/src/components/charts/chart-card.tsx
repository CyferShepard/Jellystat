import { useState } from "react";
import { useTranslation } from "react-i18next";
import { BarChart3, Table2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";
import { EmptyState, ErrorState } from "@/components/states";
import { cn } from "@/lib/utils";

/**
 * Card shell for a chart: title/description, loading skeleton, empty & error states,
 * optional chart/table toggle (pass `table`). While refetching, keeps the previous render dimmed.
 */
export function ChartCard({
  title,
  description,
  legend,
  children,
  table,
  loading,
  fetching,
  error,
  onRetry,
  empty,
  height = 300,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  legend?: React.ReactNode;
  children: React.ReactNode;
  table?: React.ReactNode;
  loading?: boolean;
  fetching?: boolean;
  error?: unknown;
  onRetry?: () => void;
  empty?: boolean;
  height?: number;
  className?: string;
}) {
  const { t } = useTranslation();
  const [view, setView] = useState<"chart" | "table">("chart");
  const showTable = view === "table" && !!table;

  let body: React.ReactNode;
  if (loading) body = <Skeleton style={{ height }} className="w-full" />;
  else if (error) body = <ErrorState error={error} onRetry={onRetry} />;
  else if (empty) body = <EmptyState title={t("ERROR_MESSAGES.NO_STATS")} />;
  else
    body = (
      <div className={cn("flex flex-col gap-3 transition-opacity", fetching && "opacity-60")}>
        {showTable ? table : children}
        {!showTable && legend}
      </div>
    );

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="min-w-0">
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          {description && <CardDescription className="mt-1">{description}</CardDescription>}
        </div>
        {table && !loading && !error && !empty && (
          <Tooltip content={showTable ? t("WS.SHOW_CHART") : t("WS.SHOW_TABLE")}>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={showTable ? t("WS.SHOW_CHART") : t("WS.SHOW_TABLE")}
              onClick={() => setView(showTable ? "chart" : "table")}
            >
              {showTable ? <BarChart3 /> : <Table2 />}
            </Button>
          </Tooltip>
        )}
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}
