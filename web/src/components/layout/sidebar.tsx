import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/tooltip";
import { Logo } from "./logo";
import { navMain, navSecondary, type NavItem } from "./nav";

function Item({ item, collapsed, onNavigate }: { item: NavItem; collapsed?: boolean; onNavigate?: () => void }) {
  const { t } = useTranslation();
  const label = t(item.label);
  const link = (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
          isActive && "bg-primary/12 text-foreground [&_svg]:text-primary",
          collapsed && "justify-center px-0",
        )
      }
    >
      <item.icon className="size-[18px] shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </NavLink>
  );
  return collapsed ? (
    <Tooltip content={label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

export function SidebarContent({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-14 items-center px-4", collapsed && "justify-center px-0")}>
        <Logo collapsed={collapsed} />
      </div>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-2 scrollbar-thin">
        {navMain.map((i) => (
          <Item key={i.to} item={i} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
        <div className="mt-auto flex flex-col gap-1 pt-4">
          {navSecondary.map((i) => (
            <Item key={i.to} item={i} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>
    </div>
  );
}
