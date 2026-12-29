"use client";

import { type FormEvent, useState } from "react";

import { useRouter } from "next/navigation";

import { ErrorView } from "@/components/ui/error-view";
import { FilledButton } from "@/components/ui/filled-button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { SubPage } from "@/components/ui/sub-page";
import { TextField } from "@/components/ui/text-field";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";

/** Changing the email address: first the address, then a check with the password. */
export default function EmailPage() {
  const t = useTranslations();
  const { state, retry } = useApiResource<{ email: string }>("/api/user/email", t.loadError);

  return (
    <SubPage title={t.profileEmail} backHref="/profile">
      {state.status === "loading" && <LoadingSpinner />}
      {state.status === "error" && <ErrorView message={state.message} onRetry={retry} />}
      {state.status === "success" && <EmailForm currentEmail={state.data.email} />}
    </SubPage>
  );
}

function EmailForm({ currentEmail }: { currentEmail: string }) {
  const t = useTranslations();
  const router = useRouter();
  const [email, setEmail] = useState(currentEmail);
  const [password, setPassword] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const { wrongPassword } = await callApi<{ wrongPassword: boolean }>(
        "/api/user/email",
        "PUT",
        { newEmail: email.trim(), password }
      );
      if (wrongPassword) setError(t.profileEmailWrongPassword);
      else router.replace("/profile");
    } catch {
      setError(t.saveError);
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (confirming) void save();
    else setConfirming(true);
  }

  // The browser checks the address itself (type="email") before the form is submitted.
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {confirming ? (
        <>
          <div>
            <p className="text-foreground font-semibold">{t.profileEmailConfirmTitle}</p>
            <p className="text-text-muted">{t.profileEmailConfirmBody}</p>
            <p className="text-foreground font-medium break-all">{email.trim()}</p>
          </div>
          <TextField
            label={t.profileEmailPassword}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError(null);
            }}
            error={error}
            required
            autoFocus
          />
        </>
      ) : (
        <TextField
          label={t.profileEmail}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      )}
      <FilledButton
        type="submit"
        loading={saving}
        disabled={!email.trim() || email.trim() === currentEmail}
      >
        {confirming ? t.confirmButton : t.saveButton}
      </FilledButton>
      {confirming && (
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setPassword("");
            setError(null);
          }}
          className="text-picnic-red w-full text-center font-medium hover:underline"
        >
          {t.changeButton}
        </button>
      )}
    </form>
  );
}
