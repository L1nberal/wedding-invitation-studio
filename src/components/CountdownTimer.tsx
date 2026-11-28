"use client";

import { useEffect, useState } from "react";
import { getCountdownParts } from "@/lib/utils";
import type { CountdownParts } from "@/lib/types";

export function CountdownTimer({ targetIso }: { targetIso: string }) {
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
        Ngày trọng đại đã đến — chúc mừng hạnh phúc!
      </p>
    );
  }

  const cells: Array<{ value: number; label: string }> = [
    { value: parts.days, label: "Ngày" },
    { value: parts.hours, label: "Giờ" },
    { value: parts.minutes, label: "Phút" },
    { value: parts.seconds, label: "Giây" },
  ];

  return (
    <div className="flex items-stretch justify-center gap-3" role="timer" aria-label="Đếm ngược tới ngày cưới">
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
