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
      "bg-[#40362F] text-[#FAF7F0] hover:bg-[#2E2620] focus-visible:ring-[#D6BD91]",
    secondary:
      "bg-[#D6BD91] text-[#40362F] hover:bg-[#C9AC7C] focus-visible:ring-[#40362F]",
    outline:
      "border border-[#D6BD91] bg-transparent text-[#40362F] hover:bg-[#FAF7F0] focus-visible:ring-[#D6BD91]",
    ghost:
      "bg-transparent text-[#40362F] hover:bg-[#F1EAD9] focus-visible:ring-[#D6BD91]",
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
        "w-full rounded-xl border border-[#E5DCC8] bg-white px-3.5 py-2.5 text-sm text-[#40362F] placeholder:text-[#A89B8A] focus:border-[#D6BD91] focus:outline-none focus:ring-2 focus:ring-[#D6BD91]/40",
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
        "w-full rounded-xl border border-[#E5DCC8] bg-white px-3.5 py-2.5 text-sm text-[#40362F] placeholder:text-[#A89B8A] focus:border-[#D6BD91] focus:outline-none focus:ring-2 focus:ring-[#D6BD91]/40",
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
        "w-full rounded-xl border border-[#E5DCC8] bg-white px-3.5 py-2.5 text-sm text-[#40362F] focus:border-[#D6BD91] focus:outline-none focus:ring-2 focus:ring-[#D6BD91]/40",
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
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-[#40362F]">
      {children}
    </label>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-[#40362F]">{label}</span>
      {children}
      {error ? <p className="mt-1 text-xs text-[#9B2C2C]">{error}</p> : null}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-[#EDE4D3] bg-white shadow-sm", className)}>
      {children}
    </div>
  );
}

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-[#F1EAD9] px-2.5 py-0.5 text-xs font-medium text-[#6B5B3E]",
        className,
      )}
    >
      {children}
    </span>
  );
}
