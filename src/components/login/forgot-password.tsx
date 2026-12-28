"use client";

import { type FormEvent, useState } from "react";

import { FilledButton } from "@/components/ui/filled-button";
import { TextField } from "@/components/ui/text-field";
import { callApi } from "@/lib/core/call-api";
import type { Translations } from "@/lib/core/i18n";
import type { CountryCode } from "@/lib/core/types";

type ForgotPasswordProps = {
  countryCode: CountryCode;
  /** The login page's texts, which follow its country selector. */
  t: Translations;
  initialEmail: string;
  onClose: () => void;
};

/** "Wachtwoord vergeten?": Picnic emails a link to set a new password. */
export function ForgotPassword({ countryCode, t, initialEmail, onClose }: ForgotPasswordProps) {
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("sending");
    try {
      await callApi("/api/auth/forgot-password", "POST", { email, countryCode });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div className="space-y-4">
        <h1 className="text-foreground text-xl font-bold">{t.forgotPasswordSentTitle}</h1>
        <p className="text-sm text-gray-600">{t.forgotPasswordSentBody}</p>
        <FilledButton onClick={onClose}>{t.backButton}</FilledButton>
      </div>
    );
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
      <div>
        <h1 className="text-foreground text-xl font-bold">{t.forgotPasswordTitle}</h1>
        <p className="mt-1 text-sm text-gray-600">{t.forgotPasswordBody}</p>
      </div>
      <TextField
        label={t.emailLabel}
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={status === "failed" ? t.sendError : null}
        required
        autoFocus
      />
      <FilledButton type="submit" loading={status === "sending"}>
        {t.forgotPasswordButton}
      </FilledButton>
      <button
        type="button"
        onClick={onClose}
        className="text-picnic-red w-full text-center text-sm font-medium hover:underline"
      >
        {t.backButton}
      </button>
    </form>
  );
}
