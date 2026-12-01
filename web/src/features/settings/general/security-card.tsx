import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { AxiosError } from "axios";
import { hashPassword } from "@/api/auth";
import { settingsApi, type CredentialsResult } from "@/api/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { PasswordInput } from "@/components/ui/password-input";
import { useConfig } from "@/hooks/use-config";
import { errorMessage } from "@/lib/api";
import { Field, SettingRow, SettingsCard } from "../settings-ui";

/** Username / password update (/api/updateCredentials) + require-login toggle (/api/setRequireLogin). */
export function SecurityCard() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: config } = useConfig();
  const [username, setUsername] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [requireLogin, setRequireLoginState] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    if (config?.APP_USER) setUsername(config.APP_USER);
  }, [config?.APP_USER]);
  useEffect(() => {
    if (config) setRequireLoginState(config.REQUIRE_LOGIN);
  }, [config]);

  const save = useMutation({
    mutationFn: async () => {
      try {
        return await settingsApi.updateCredentials(
          username.trim(),
          current ? hashPassword(current) : undefined,
          next ? hashPassword(next) : undefined,
        );
      } catch (e) {
        // the backend answers 400 with { isValid: true } when only the username changed
        const data = (e as AxiosError<CredentialsResult>).response?.data;
        if (data?.isValid) return data;
        throw e;
      }
    },
    onSuccess: () => {
      toast.success(current || next ? t("PASSWORD_UPDATE_SUCCESS") : t("SETTINGS_SAVED"));
      setCurrent("");
      setNext("");
      qc.invalidateQueries({ queryKey: ["config"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const toggleLogin = useMutation({
    mutationFn: (v: boolean) => settingsApi.setRequireLogin(v),
    onMutate: (v) => setRequireLoginState(v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["config"] }),
    onError: (e, v) => {
      setRequireLoginState(!v);
      toast.error(errorMessage(e));
    },
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if ((current && !next) || (next && next.length < 6)) {
      toast.error(t("ERROR_MESSAGES.PASSWORD_LENGTH"));
      return;
    }
    if (!username.trim()) {
      toast.error(t("ERROR_MESSAGES.USERNAME_REQUIRED"));
      return;
    }
    save.mutate();
  }

  return (
    <form onSubmit={submit}>
      <SettingsCard
        title={t("SETTINGS_PAGE.SECURITY")}
        description={t("WS.SETTINGS_SECURITY_DESCRIPTION")}
        footer={
          <Button type="submit" size="sm" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {t("SETTINGS_PAGE.UPDATE")}
          </Button>
        }
      >
        <SettingRow label={t("SETTINGS_PAGE.REQUIRE_LOGIN")} description={t("WS.SETTINGS_REQUIRE_LOGIN_DESCRIPTION")}>
          <div className="flex justify-start sm:justify-end">
            <Switch
              checked={!!requireLogin}
              disabled={requireLogin === undefined || toggleLogin.isPending}
              onCheckedChange={(v) => toggleLogin.mutate(v)}
              aria-label={t("SETTINGS_PAGE.REQUIRE_LOGIN")}
            />
          </div>
        </SettingRow>
        <Separator />
        <Field label={t("USERNAME")} htmlFor="JS_USERNAME">
          <Input id="JS_USERNAME" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("SETTINGS_PAGE.CURRENT_PASSWORD")} htmlFor="JS_C_PASSWORD">
            <PasswordInput id="JS_C_PASSWORD" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
          </Field>
          <Field label={t("SETTINGS_PAGE.NEW_PASSWORD")} htmlFor="JS_PASSWORD">
            <PasswordInput id="JS_PASSWORD" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
          </Field>
        </div>
      </SettingsCard>
    </form>
  );
}
