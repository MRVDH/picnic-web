import { type InputHTMLAttributes, useId } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** What is wrong with the value, shown below the field. */
  error?: string | null;
};

/** A labelled text input with an optional error, as the app's forms show it. */
export function TextField({ label, error, className = "", ...props }: TextFieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="text-foreground mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        type="text"
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`text-foreground w-full rounded-lg border bg-white px-3 py-2.5 text-base placeholder:text-gray-400 focus:ring-1 focus:outline-none disabled:opacity-50 ${
          error
            ? "border-picnic-red focus:ring-picnic-red"
            : "border-input-border focus:border-input-focus focus:ring-input-focus"
        }`}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-picnic-red mt-1 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
