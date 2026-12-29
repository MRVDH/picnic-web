import type { ButtonHTMLAttributes } from "react";

import { CircularProgress } from "@/components/ui/circular-progress";

type FilledButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Shows a spinner instead of the label and blocks further clicks. */
  loading?: boolean;
};

/** The app's main action of a screen: a full-width red button. */
export function FilledButton({
  loading = false,
  disabled,
  children,
  className = "",
  ...props
}: FilledButtonProps) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      className={`bg-picnic-red enabled:hover:bg-picnic-red-dark flex min-h-12 w-full items-center justify-center rounded-xl px-4 py-3 text-base font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {loading ? <CircularProgress size={20} /> : children}
    </button>
  );
}
