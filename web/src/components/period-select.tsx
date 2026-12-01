import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const presets = [1, 7, 30, 90, 180, 365];

/** Compact "last N days" picker with presets + custom value. */
export function PeriodSelect({ value, onChange, className }: { value: number; onChange: (days: number) => void; className?: string }) {
  const { t } = useTranslation();
  const [custom, setCustom] = useState(String(value));
  const [open, setOpen] = useState(false);

  const label = (d: number) => (d === 1 ? t("GLOBAL_STATS.LAST_24_HRS") : t("WS.LAST_N_DAYS", { count: d }));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <CalendarDays />
          {label(value)}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 p-2">
        <div className="grid grid-cols-2 gap-1">
          {presets.map((d) => (
            <Button
              key={d}
              size="sm"
              variant={d === value ? "secondary" : "ghost"}
              className="justify-start"
              onClick={() => {
                onChange(d);
                setCustom(String(d));
                setOpen(false);
              }}
            >
              {label(d)}
            </Button>
          ))}
        </div>
        <form
          className="mt-2 flex items-center gap-2 border-t pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = parseInt(custom);
            if (n >= 1) {
              onChange(n);
              setOpen(false);
            }
          }}
        >
          <Input type="number" min={1} value={custom} onChange={(e) => setCustom(e.target.value)} className="h-8" />
          <span className="text-xs text-muted-foreground">{t("UNITS.DAYS")}</span>
          <Button size="sm" type="submit">
            OK
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
