import { Activity, BarChart3, GanttChart, Home, Info, Library, Settings, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string; // i18n key
  icon: LucideIcon;
  end?: boolean;
}

export const navMain: NavItem[] = [
  { to: "/", label: "MENU_TABS.HOME", icon: Home, end: true },
  { to: "/libraries", label: "MENU_TABS.LIBRARIES", icon: Library },
  { to: "/users", label: "MENU_TABS.USERS", icon: Users },
  { to: "/activity", label: "MENU_TABS.ACTIVITY", icon: Activity },
  { to: "/timeline", label: "MENU_TABS.TIMELINE", icon: GanttChart },
  { to: "/statistics", label: "MENU_TABS.STATISTICS", icon: BarChart3 },
];

export const navSecondary: NavItem[] = [
  { to: "/settings", label: "MENU_TABS.SETTINGS", icon: Settings },
  { to: "/about", label: "MENU_TABS.ABOUT", icon: Info },
];
