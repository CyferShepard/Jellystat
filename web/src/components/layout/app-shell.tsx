import { Suspense, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { PageLoader } from "@/components/page-loader";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { usePref } from "@/lib/prefs";
import { cn } from "@/lib/utils";
import { SidebarContent } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell() {
  const [collapsed, setCollapsed] = usePref("ws-sidebar-collapsed", false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh">
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r bg-sidebar transition-[width] duration-200 md:block",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} onToggleCollapse={() => setCollapsed(!collapsed)} />
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 md:px-8 md:py-8">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
