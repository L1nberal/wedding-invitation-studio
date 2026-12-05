import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const styles: Record<ButtonVariant, string> = {
    primary:
      "bg-moss text-paper hover:bg-moss-deep focus-visible:ring-brass",
    secondary:
      "bg-brass text-ink hover:bg-brass-deep focus-visible:ring-moss",
    outline:
      "border border-brass bg-transparent text-ink hover:bg-paper focus-visible:ring-brass",
    ghost:
      "bg-transparent text-ink hover:bg-wash focus-visible:ring-brass",
    danger:
      "bg-[#9B2C2C] text-white hover:bg-[#7F1D1D] focus-visible:ring-[#9B2C2C]",
  };
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-4 focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/40",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      className={cn(
        "w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-4 focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/40",
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brass focus:outline-none focus:ring-2 focus:ring-brass/40",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">
      {children}
    </label>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? <p className="mt-1 text-xs text-[#9B2C2C]">{error}</p> : null}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-rule-soft bg-white shadow-sm", className)}>
      {children}
    </div>
  );
}

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-wash px-2.5 py-0.5 text-xs font-medium text-ink-2",
        className,
      )}
    >
      {children}
    </span>
  );
}
