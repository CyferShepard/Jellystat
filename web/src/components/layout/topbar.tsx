import { useTranslation } from "react-i18next";
import { Check, Languages, LogOut, Menu, Monitor, Moon, PanelLeft, Sun, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme, type Theme } from "@/hooks/use-theme";
import { useConfig, useServerName } from "@/hooks/use-config";
import { languages } from "@/lib/i18n";
import { setToken } from "@/lib/auth";
import { cn } from "@/lib/utils";

const themeIcons: Record<Theme, typeof Sun> = { light: Sun, dark: Moon, system: Monitor };

export function Topbar({ onMenu, onToggleCollapse }: { onMenu: () => void; onToggleCollapse: () => void }) {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { data: config } = useConfig();
  const server = useServerName();
  const ThemeIcon = themeIcons[theme];

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
      <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={onMenu} aria-label="Menu">
        <Menu />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="hidden md:inline-flex"
        onClick={onToggleCollapse}
        aria-label="Toggle sidebar"
      >
        <PanelLeft />
      </Button>

      {config?.JF_HOST && (
        <a
          href={config.settings?.EXTERNAL_URL || config.JF_HOST}
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-2 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted sm:flex"
        >
          <span className="size-2 rounded-full bg-success shadow-[0_0_0_3px] shadow-success/20" />
          {server}
          <span className="max-w-56 truncate opacity-70">{config.JF_HOST.replace(/^https?:\/\//, "")}</span>
        </a>
      )}

      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={t("SETTINGS_PAGE.LANGUAGE")}>
              <Languages />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t("SETTINGS_PAGE.LANGUAGE")}</DropdownMenuLabel>
            {languages.map((l) => (
              <DropdownMenuItem key={l.id} onSelect={() => i18n.changeLanguage(l.id)}>
                <span className="flex-1">{l.label}</span>
                <Check className={cn("opacity-0", i18n.language === l.id && "opacity-100")} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Theme">
              <ThemeIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(["light", "dark", "system"] as Theme[]).map((th) => {
              const Icon = themeIcons[th];
              return (
                <DropdownMenuItem key={th} onSelect={() => setTheme(th)}>
                  <Icon />
                  <span className="flex-1">{t(`WS.THEME_${th.toUpperCase()}`)}</span>
                  <Check className={cn("opacity-0", theme === th && "opacity-100")} />
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 px-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary">
                <User className="size-3.5" />
              </span>
              <span className="hidden max-w-28 truncate sm:inline">{config?.APP_USER}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{config?.APP_USER}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setToken(null)}>
              <LogOut />
              {t("MENU_TABS.LOGOUT")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
