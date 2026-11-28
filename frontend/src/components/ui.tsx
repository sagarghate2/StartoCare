import { Link } from "react-router-dom";
import { LoaderCircle, type LucideIcon } from "lucide-react";
import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import type { BookingStatus, VerificationStatus } from "../types/api";
import { titleCase } from "../utils/format";

export function Button({
  children, className = "", variant = "primary", busy = false, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "quiet" | "danger"; busy?: boolean }) {
  const variants = {
    primary: "bg-forest text-white hover:bg-[#115643] shadow-sm",
    secondary: "bg-mint text-forest hover:bg-[#dcefe7]",
    quiet: "bg-transparent text-ink hover:bg-canvas",
    danger: "bg-rose-50 text-rose-700 hover:bg-rose-100",
  };
  return (
    <button className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`} disabled={busy || props.disabled} {...props}>
      {busy && <LoaderCircle size={16} className="animate-spin" />}{children}
    </button>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 ${className}`}>{children}</section>;
}

export function PageTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-forest">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatusPill({ status }: { status: BookingStatus | VerificationStatus }) {
  const tone = ["COMPLETED", "VERIFIED", "CONFIRMED", "PAID"].includes(status)
    ? "bg-emerald-50 text-emerald-700"
    : ["CANCELLED", "DECLINED", "REJECTED", "FAILED"].includes(status)
      ? "bg-rose-50 text-rose-700"
      : "bg-amber-50 text-amber-800";
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{titleCase(status)}</span>;
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-mint text-forest"><Icon size={25} /></span>
      <h3 className="font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading your information…" }: { label?: string }) {
  return <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted"><LoaderCircle className="animate-spin text-forest" size={20} />{label}</div>;
}

export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }>(
  function Field({ label, error, className = "", ...props }, ref) {
    const id = props.id || props.name;
    return (
      <label htmlFor={id} className={`block ${className}`}>
        <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
        <input ref={ref} id={id} className={`min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-[#9aaba5] focus:border-forest focus:ring-4 focus:ring-forest/10 ${error ? "border-rose-400" : "border-line"}`} {...props} />
        {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
      </label>
    );
  },
);

export const SelectField = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: ReactNode }>(
  function SelectField({ label, error, children, ...props }, ref) {
    return (
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
        <select ref={ref} className={`min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-forest focus:ring-4 focus:ring-forest/10 ${error ? "border-rose-400" : "border-line"}`} {...props}>
          {children}
        </select>
        {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
      </label>
    );
  },
);

export function InlineError({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-800">{children}</div>;
}

export function AppLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="font-semibold text-forest hover:underline">{children}</Link>;
}
