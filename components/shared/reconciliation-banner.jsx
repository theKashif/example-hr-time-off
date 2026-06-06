"use client";

import { StatusBadge } from "@/components/shared/status-badge";

const toneStyles = {
  info: "border-sky-200 bg-sky-50 text-sky-950",
  success: "border-emerald-200 bg-emerald-50 text-emerald-950",
  warning: "border-amber-200 bg-amber-50 text-amber-950",
  danger: "border-rose-200 bg-rose-50 text-rose-950",
};

export function ReconciliationBanner({
  title,
  message,
  tone = "info",
  badge,
}) {
  if (!title && !message) return null;

  return (
    <div
      className={`rounded-3xl border px-4 py-4 shadow-sm ${toneStyles[tone] ?? toneStyles.info}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {title ? <p className="font-semibold">{title}</p> : null}
          {message ? <p className="mt-1 text-sm opacity-80">{message}</p> : null}
        </div>
        {badge ? <StatusBadge tone={tone === "danger" ? "conflicted" : "pending"}>{badge}</StatusBadge> : null}
      </div>
    </div>
  );
}
