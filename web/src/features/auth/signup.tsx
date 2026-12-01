import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/api/auth";
import { setToken } from "@/lib/auth";
import { AuthLayout } from "./auth-layout";
import { PasswordInput } from "@/components/ui/password-input";
import { authError } from "./errors";

export function SignupPage({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim()) return setError(t("ERROR_MESSAGES.USERNAME_REQUIRED"));
    if (password.length < 6) return setError(t("ERROR_MESSAGES.PASSWORD_LENGTH"));
    setBusy(true);
    setError(null);
    try {
      const r = await authApi.createUser(username.trim(), password);
      setToken(r.token);
      onDone();
    } catch (err) {
      setError(authError(err, "ERROR_MESSAGES.UNAUTHORIZED"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={t("WS.CREATE_ADMIN")} description={t("WS.CREATE_ADMIN_DESCRIPTION")} step={{ current: 1, total: 2 }}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid gap-2">
          <Label htmlFor="username">{t("USERNAME")}</Label>
          <Input id="username" autoComplete="username" autoFocus value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">{t("PASSWORD")}</Label>
          <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
        <Button type="submit" disabled={busy} className="mt-2">
          {busy && <Loader2 className="animate-spin" />}
          {t("CREATE_USER")}
        </Button>
      </form>
    </AuthLayout>
  );
}
