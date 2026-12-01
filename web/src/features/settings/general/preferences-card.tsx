import { useTranslation } from "react-i18next";
import { Monitor, Moon, Sun } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useTheme, type Theme } from "@/hooks/use-theme";
import { languages } from "@/lib/i18n";
import { usePref } from "@/lib/prefs";
import { Segmented, SettingRow, SettingsCard } from "../settings-ui";
import { PreferredAdminRow } from "./admin-card";

/** Preferred admin + per-browser display preferences (hour format, language, theme). */
export function PreferencesCard() {
  const { t, i18n } = useTranslation();
  const [twelveHour, setTwelveHour] = usePref<boolean>("12hr", false);
  const { theme, setTheme } = useTheme();
  const current = languages.find((l) => l.id === i18n.resolvedLanguage || l.id === i18n.language)?.id ?? "en-GB";

  return (
    <SettingsCard title={t("WS.SETTINGS_PREFERENCES")} description={t("WS.SETTINGS_PREFERENCES_DESCRIPTION")}>
      <PreferredAdminRow />
      <Separator />
      <SettingRow label={t("SETTINGS_PAGE.HOUR_FORMAT")}>
        <Segmented
          value={twelveHour ? "12" : "24"}
          onChange={(v) => setTwelveHour(v === "12")}
          options={[
            { value: "12", label: t("SETTINGS_PAGE.HOUR_FORMAT_12") },
            { value: "24", label: t("SETTINGS_PAGE.HOUR_FORMAT_24") },
          ]}
        />
      </SettingRow>
      <SettingRow label={t("SETTINGS_PAGE.LANGUAGE")}>
        <Select value={current} onValueChange={(v) => i18n.changeLanguage(v)}>
          <SelectTrigger aria-label={t("SETTINGS_PAGE.LANGUAGE")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
      <SettingRow label={t("WS.THEME")}>
        <Segmented<Theme>
          value={theme}
          onChange={setTheme}
          options={[
            { value: "dark", label: <span className="inline-flex items-center gap-1.5"><Moon className="size-3.5" />{t("WS.THEME_DARK")}</span> },
            { value: "light", label: <span className="inline-flex items-center gap-1.5"><Sun className="size-3.5" />{t("WS.THEME_LIGHT")}</span> },
            { value: "system", label: <span className="inline-flex items-center gap-1.5"><Monitor className="size-3.5" />{t("WS.THEME_SYSTEM")}</span> },
          ]}
        />
      </SettingRow>
    </SettingsCard>
  );
}
