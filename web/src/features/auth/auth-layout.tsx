import { useTranslation } from "react-i18next";
import { LogoMark } from "@/components/layout/logo";

export function AuthLayout({
  title,
  description,
  step,
  children,
}: {
  title: string;
  description?: string;
  step?: { current: number; total: number };
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(60%_50%_at_20%_0%,color-mix(in_oklch,var(--chart-1)_25%,transparent),transparent),radial-gradient(50%_40%_at_90%_100%,color-mix(in_oklch,var(--chart-2)_20%,transparent),transparent)]"
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <LogoMark className="size-12" />
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          {step && (
            <div className="flex items-center gap-2">
              {Array.from({ length: step.total }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-8 rounded-full ${i < step.current ? "bg-primary" : "bg-muted"}`}
                />
              ))}
              <span className="sr-only">
                {t("FT_SETUP_PROGRESS", { STEP: step.current, TOTAL: step.total })
                  .replace("{STEP}", String(step.current))
                  .replace("{TOTAL}", String(step.total))}
              </span>
            </div>
          )}
        </div>
        <div className="rounded-xl border bg-card/80 p-6 shadow-xl backdrop-blur">{children}</div>
      </div>
    </div>
  );
}
