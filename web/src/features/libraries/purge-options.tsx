import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SectionTitle } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states";
import { errorMessage } from "@/lib/api";

export interface PurgeOption {
  id: string;
  label: string;
  withActivity: boolean;
  run: () => Promise<unknown>;
}

/** "Archived data options": list of destructive purge actions, each behind a confirmation dialog. */
export function PurgeOptions({ options, onDone }: { options: PurgeOption[]; onDone: (opt: PurgeOption) => void }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<PurgeOption | null>(null);

  const purge = useMutation({
    mutationFn: (opt: PurgeOption) => opt.run(),
    onSuccess: (_d, opt) => {
      toast.success(t("WS.PURGE_DONE"));
      setSelected(null);
      onDone(opt);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <section>
      <SectionTitle>{t("ITEM_INFO.ARCHIVED_DATA_OPTIONS")}</SectionTitle>
      {options.length === 0 ? (
        <EmptyState icon={Trash2} title={t("WS.NO_PURGE_OPTIONS")} />
      ) : (
        <Card className="divide-y border-danger/30">
          {options.map((o) => (
            <div key={o.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium">{o.label}</p>
                <p className="text-xs text-muted-foreground">
                  {o.withActivity ? t("WS.PURGE_WITH_ACTIVITY_HINT") : t("WS.PURGE_HINT")}
                </p>
              </div>
              <Button variant="destructive" size="sm" className="shrink-0" onClick={() => setSelected(o)}>
                <Trash2 />
                {t("ITEM_INFO.PURGE")}
              </Button>
            </div>
          ))}
        </Card>
      )}

      <AlertDialog open={!!selected} onOpenChange={(o) => !o && !purge.isPending && setSelected(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>{t("ITEM_INFO.CONFIRM_ACTION")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("ITEM_INFO.CONFIRM_ACTION_MESSAGE")}
            {selected?.withActivity ? ` ${t("ITEM_INFO.CONFIRM_ACTION_MESSAGE_2")}` : ""}?
          </AlertDialogDescription>
          {selected && <p className="rounded-md bg-muted px-3 py-2 text-sm">{selected.label}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={purge.isPending}>{t("CLOSE")}</AlertDialogCancel>
            <Button variant="destructive" disabled={purge.isPending} onClick={() => selected && purge.mutate(selected)}>
              <Trash2 />
              {purge.isPending ? t("WS.PURGING") : t("ITEM_INFO.PURGE")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
