"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import { getCountdownParts } from "@/lib/utils";
import type { CountdownParts } from "@/lib/types";

export function CountdownTimer({ targetIso }: { targetIso: string }) {
  const { t } = useLocale();
  const [parts, setParts] = useState<CountdownParts>(() =>
    getCountdownParts(targetIso),
  );

  useEffect(() => {
    const tick = () => setParts(getCountdownParts(targetIso));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  if (parts.passed) {
    return (
      <p className="text-center font-display text-xl italic text-[#40362F]">
        {t.publicInvitation.passedMessage}
      </p>
    );
  }

  const cells: Array<{ value: number; label: string }> = [
    { value: parts.days, label: t.publicInvitation.days },
    { value: parts.hours, label: t.publicInvitation.hours },
    { value: parts.minutes, label: t.publicInvitation.minutes },
    { value: parts.seconds, label: t.publicInvitation.seconds },
  ];

  return (
    <div className="flex items-stretch justify-center gap-3" role="timer" aria-label={t.publicInvitation.countdownAria}>
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="flex min-w-16 flex-col items-center rounded-2xl border border-[#EDE4D3] bg-white px-3 py-3 shadow-sm"
        >
          <span className="font-display text-2xl font-bold tabular-nums text-[#40362F] sm:text-3xl">
            {String(cell.value).padStart(2, "0")}
          </span>
          <span className="text-xs text-[#8A7B6C]">{cell.label}</span>
        </div>
      ))}
    </div>
  );
}
