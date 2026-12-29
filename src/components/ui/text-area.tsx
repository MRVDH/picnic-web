import type { TextareaHTMLAttributes } from "react";

/** A multi-line input whose placeholder is also its accessible name, as in the app's comment boxes. */
export function TextArea({
  placeholder,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { placeholder: string }) {
  return (
    <textarea
      rows={3}
      {...props}
      placeholder={placeholder}
      aria-label={placeholder}
      className={`border-input-border text-foreground focus:border-input-focus focus:ring-input-focus w-full rounded-lg border bg-white px-3 py-2.5 text-base placeholder:text-gray-400 focus:ring-1 focus:outline-none ${className}`}
    />
  );
}
