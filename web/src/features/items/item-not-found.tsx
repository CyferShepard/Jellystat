import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CloudDownload, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/states";
import { itemsApi } from "@/api/items";
import { errorMessage } from "@/lib/api";
import { useServerName } from "@/hooks/use-config";

/** Shown when the item isn't in the local DB: offers to fetch it from the media server (/sync/fetchItem). */
export function ItemNotFound({ itemId, onFetched }: { itemId: string; onFetched: () => void }) {
  const { t } = useTranslation();
  const server = useServerName();
  const fetchItem = useMutation({
    mutationFn: () => itemsApi.fetchItem(itemId),
    onSuccess: (res) => {
      const err = (res as { error?: string } | null)?.error;
      if (err) {
        toast.error(err);
        return;
      }
      onFetched();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const failed = fetchItem.isError ? errorMessage(fetchItem.error) : (fetchItem.data as { error?: string } | null)?.error;

  return (
    <EmptyState
      icon={SearchX}
      title={t("WS.ITEM_NOT_FOUND")}
      description={failed ?? t("WS.ITEM_NOT_FOUND_DESCRIPTION", { server })}
      action={
        <Button
          variant={failed ? "outline" : "default"}
          disabled={fetchItem.isPending || !!failed}
          onClick={() => fetchItem.mutate()}
        >
          <CloudDownload />
          {fetchItem.isPending ? t("WS.FETCHING") : t("WS.FETCH_ITEM_FROM_SERVER", { server })}
        </Button>
      }
    />
  );
}
