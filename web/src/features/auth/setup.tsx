import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/api/auth";
import { http } from "@/lib/api";
import { AuthLayout } from "./auth-layout";
import { PasswordInput } from "@/components/ui/password-input";
import { authError } from "./errors";

export function SetupPage({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const [host, setHost] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await authApi.configSetup(host.trim(), apiKey.trim());
      // Kick off the first full sync in the background.
      http.get("/sync/beginSync").catch(() => undefined);
      onDone();
    } catch (err) {
      setError(authError(err, "ERROR_MESSAGES.UNAUTHORIZED"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={t("WS.CONNECT_SERVER")} description={t("WS.CONNECT_SERVER_DESCRIPTION")} step={{ current: 2, total: 2 }}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid gap-2">
          <Label htmlFor="host">{t("WS.SERVER_URL")}</Label>
          <Input
            id="host"
            placeholder="http://192.168.0.10:8096"
            autoFocus
            required
            value={host}
            onChange={(e) => setHost(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="key">{t("SETTINGS_PAGE.API_KEY")}</Label>
          <PasswordInput id="key" required value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
          <p className="text-xs text-muted-foreground">{t("WS.API_KEY_HINT")}</p>
        </div>
        {error && <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
        <Button type="submit" disabled={busy} className="mt-2">
          {busy && <Loader2 className="animate-spin" />}
          {busy ? t("VALIDATING") : t("WS.CONNECT")}
        </Button>
      </form>
    </AuthLayout>
  );
}
