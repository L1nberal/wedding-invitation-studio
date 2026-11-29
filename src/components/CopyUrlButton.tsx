"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";
import { Button } from "./ui";

export function CopyUrlButton({ url, label }: { url: string; label?: string }) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button type="button" variant="outline" onClick={copy}>
      {copied ? <Check className="h-4 w-4 text-[#7A8F7D]" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
      {copied ? t.publicInvitation.copied : (label ?? t.publicInvitation.copyLink)}
    </Button>
  );
}
