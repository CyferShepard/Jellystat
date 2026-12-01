import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import "@fontsource-variable/inter";
import "./styles/globals.css";
import { i18nReady } from "./lib/i18n";
import { baseUrl } from "./lib/env";
import { TooltipProvider } from "./components/ui/tooltip";
import { useTheme } from "./hooks/use-theme";
import { App } from "./app";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1, staleTime: 30_000 },
  },
});

function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster theme={theme} position="bottom-right" richColors closeButton visibleToasts={5} />;
}

i18nReady.finally(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter basename={baseUrl || "/"}>
          <TooltipProvider delayDuration={200}>
            <App />
            <ThemedToaster />
          </TooltipProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </React.StrictMode>,
  );
});
