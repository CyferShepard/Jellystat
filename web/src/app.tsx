import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { ServerCrash } from "lucide-react";
import { authApi } from "@/api/auth";
import { useToken } from "@/hooks/use-auth";
import { useTaskToasts } from "@/hooks/use-socket";
import { FullScreenLoader, EmptyState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { LoginPage } from "@/features/auth/login";
import { SignupPage } from "@/features/auth/signup";
import { SetupPage } from "@/features/auth/setup";
import { AppRouter } from "./router";

function Authenticated() {
  useTaskToasts();
  return <AppRouter />;
}

export function App() {
  const { t } = useTranslation();
  const token = useToken();
  const qc = useQueryClient();
  const status = useQuery({ queryKey: ["isConfigured"], queryFn: authApi.isConfigured, retry: 1 });

  if (status.isPending) return <FullScreenLoader />;
  if (status.isError)
    return (
      <div className="flex min-h-dvh items-center justify-center p-4">
        <EmptyState
          icon={ServerCrash}
          title={t("WS.BACKEND_UNREACHABLE")}
          description={t("WS.BACKEND_UNREACHABLE_DESCRIPTION")}
          action={<Button onClick={() => status.refetch()}>{t("WS.RETRY")}</Button>}
        />
      </div>
    );

  const refresh = () => qc.invalidateQueries({ queryKey: ["isConfigured"] });
  const state = status.data.state;

  if (state === 0) return <SignupPage onDone={refresh} />;
  if (state === 1) return <SetupPage onDone={refresh} />;
  if (!token) return <LoginPage />;
  return <Authenticated key={token} />;
}
