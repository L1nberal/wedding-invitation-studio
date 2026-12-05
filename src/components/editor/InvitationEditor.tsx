"use client";

import { useCallback, useDeferredValue, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  Eye,
  ImagePlus,
  Link2,
  Loader2,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  Share2,
  Smartphone,
  Monitor,
  Undo2,
  X,
} from "lucide-react";
import type { CardElement, Decoration, FontFamily, InvitationContent, InvitationDraft, Template } from "@/lib/types";
import { getDefaultDesign, normalizeDesign } from "@/lib/templates";
import {
  BACKGROUNDS,
  DEFAULT_NAME_SIZE,
  DEFAULT_TEXT_SIZE,
  FONT_OPTIONS,
  MAX_PHOTO_BYTES,
  NAME_SIZE_RANGE,
  TEXT_SIZE_RANGE,
  THEME_COLORS,
} from "@/lib/constants";
import { invitationContentSchema } from "@/lib/validation";
import { loadDraftById, saveDraft } from "@/lib/drafts";
import { saveRemoteDraft } from "@/lib/draftApi";
import { useLocale } from "@/lib/i18n/context";
import { InvitationCard, PAPER_GRAIN_SVG } from "@/components/invitation/InvitationCard";
import { QrCodeImage } from "@/components/QrCodeImage";
import { Button, Field, Input, Label, Select, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";

const ALL_DECORATIONS: readonly Decoration[] = [
  "frame",
  "flourish",
  "corner-bouquet",
  "monogram",
  "song-hy",
  "hearts",
  "leaves",
  "arch",
  "watercolor-wash",
  "wax-seal",
  "ribbon",
  "filigree",
  "lace",
  "damask",
  "gold-band",
  "script-accent",
  "baby-breath",
  "barcode",
  "sakura",
  "line-art",
];

const CARD_ELEMENT_OPTIONS: Array<{ value: CardElement; appliesTo?: (t: Template) => boolean }> = [
  { value: "title" },
  { value: "invite-line" },
  { value: "names" },
  { value: "ampersand" },
  { value: "photo" },
  { value: "divider" },
  { value: "date" },
  { value: "reception" },
  { value: "address" },
  { value: "parents" },
  { value: "notes" },
  { value: "brand" },
  { value: "scene", appliesTo: (t) => Boolean(t.scene) },
  { value: "pattern", appliesTo: (t) => Boolean(t.pattern && t.pattern !== "none") },
  { value: "texture" },
  {
    value: "layout-accent",
    appliesTo: (t) => t.layout === "modern" || t.layout === "boarding-pass" || t.layout === "arch-window",
  },
];

/** Number input that only commits values within range, so typing "4" on the way to "48" does not jump. */
function SizeInput({
  label,
  value,
  min,
  max,
  defaultValue,
  defaultLabel,
  sliderSuffix,
  rangeFrom,
  rangeTo,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  defaultLabel: string;
  sliderSuffix: string;
  rangeFrom: string;
  rangeTo: string;
  onChange: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));
  const [syncedValue, setSyncedValue] = useState(value);
  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(String(value));
  }
  const commit = (raw: string) => {
    setText(raw);
    const n = Number(raw);
    if (raw.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) onChange(n);
  };
  const inputId = useId();

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">{label}</label>
        {value !== defaultValue && (
          <button type="button" onClick={() => onChange(defaultValue)} className="text-xs font-medium text-accent hover:underline">
            {defaultLabel} ({defaultValue}px)
          </button>
        )}
      </div>
      <div className="mt-1.5 flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`${label} ${sliderSuffix}`}
          className="h-2 flex-1 cursor-pointer accent-moss"
        />
        <div className="relative w-20 shrink-0">
          <Input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={1}
            value={text}
            onChange={(e) => commit(e.target.value)}
            onBlur={() => setText(String(value))}
            className="pr-8 text-right"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-3">px</span>
        </div>
      </div>
      <p className="mt-1 text-xs text-ink-3">{rangeFrom} {min} {rangeTo} {max}px.</p>
    </div>
  );
}

interface EditorProps {
  template: Template;
  initialDraft?: InvitationDraft;
  /** True when the user is logged in — drafts and published invitations are then saved to their account. */
  isLoggedIn?: boolean;
}

type Tab = "edit" | "preview";

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

/** The card shows the photo at ~120px and exports it at ~3x, so a larger original only bloats drafts. */
const PHOTO_MAX_EDGE = 1200;

async function downscalePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, PHOTO_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  // JPEG has no alpha; without a fill, transparent pixels turn black.
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

/**
 * html-to-image renders the card inside an SVG image; a background SVG nested in
 * there loses its filter and paints its rect solid black. Drawing the grain tile
 * on its own (where the filter does run) yields a PNG that survives the nesting.
 */
async function rasterizePaperGrain(): Promise<string> {
  const img = new Image();
  img.src = PAPER_GRAIN_SVG;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  ctx.drawImage(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function InvitationEditor({ template, initialDraft, isLoggedIn = false }: EditorProps) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const ed = t.editor;
  const timeLocale = locale === "en" ? "en-US" : "vi-VN";
  const [draft, setDraft] = useState<InvitationDraft>(() => {
    if (initialDraft) return { ...initialDraft, design: normalizeDesign(initialDraft.design) };
    return {
      id: crypto.randomUUID(),
      templateSlug: template.slug,
      content: { ...template.defaultContent },
      design: getDefaultDesign(template),
      updatedAt: new Date().toISOString(),
    };
  });
  const [past, setPast] = useState<InvitationDraft[]>([]);
  const [future, setFuture] = useState<InvitationDraft[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [justSavedDraft, setJustSavedDraft] = useState(false);
  const [draftError, setDraftError] = useState("");
  const [tab, setTab] = useState<Tab>("edit");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [photoError, setPhotoError] = useState<string>("");
  const [exporting, setExporting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedUrl, setPublishedUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // The draft as it was opened. Autosave skips it, so merely opening the
  // editor does not create an empty draft. Every edit creates a new object,
  // so a reference check is enough (and avoids serialising the photo).
  const [pristineDraft] = useState(draft);
  // The card re-renders at low priority so typing in the form stays responsive.
  const previewDraft = useDeferredValue(draft);

  // Autosave (debounced), only once the user has changed something. Only
  // logged-in users save drafts; guests keep an unsaved working copy in this
  // browser so their work survives the trip through sign-in.
  useEffect(() => {
    if (draft === pristineDraft) return;
    const id = setTimeout(() => {
      if (!isLoggedIn) {
        saveDraft(draft);
        return;
      }
      saveRemoteDraft(draft)
        .then(() => {
          setDraftError("");
          setSavedAt(new Date().toLocaleTimeString(timeLocale));
        })
        .catch((err: unknown) => setDraftError(errorMessage(err, ed.saveDraftFallbackError)));
    }, 800);
    return () => clearTimeout(id);
  }, [draft, pristineDraft, isLoggedIn, timeLocale, ed.saveDraftFallbackError]);

  // Saving and publishing need an account: keep the work locally, sign in, then come back to it.
  const goToLogin = useCallback(() => {
    saveDraft(draft);
    router.push(`/dang-nhap?next=${encodeURIComponent(`/tao-thiep-cuoi/${draft.id}`)}`);
  }, [draft, router]);

  const saveDraftNow = useCallback(async () => {
    if (!isLoggedIn) {
      goToLogin();
      return;
    }
    setSavingDraft(true);
    try {
      await saveRemoteDraft({ ...draft, updatedAt: new Date().toISOString() });
      setDraftError("");
      setSavedAt(new Date().toLocaleTimeString(timeLocale));
      setJustSavedDraft(true);
      setTimeout(() => setJustSavedDraft(false), 2500);
    } catch (err) {
      setDraftError(errorMessage(err, ed.saveDraftFallbackError));
    } finally {
      setSavingDraft(false);
    }
  }, [draft, isLoggedIn, goToLogin, timeLocale, ed.saveDraftFallbackError]);

  const applyDraft = useCallback((next: InvitationDraft) => {
    setPast((p) => [...p.slice(-49), draft]);
    setFuture([]);
    setDraft(next);
  }, [draft]);

  const updateContent = useCallback(
    (patch: Partial<InvitationContent>) => {
      applyDraft({ ...draft, content: { ...draft.content, ...patch }, updatedAt: new Date().toISOString() });
    },
    [applyDraft, draft],
  );

  const updateDesign = useCallback(
    (patch: Partial<InvitationDraft["design"]>) => {
      applyDraft({ ...draft, design: { ...draft.design, ...patch }, updatedAt: new Date().toISOString() });
    },
    [applyDraft, draft],
  );

  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const prev = p[p.length - 1];
      setFuture((f) => [draft, ...f]);
      setDraft(prev);
      return p.slice(0, -1);
    });
  }, [draft]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p, draft]);
      setDraft(next);
      return f.slice(1);
    });
  }, [draft]);

  const resetToTemplate = useCallback(() => {
    applyDraft({
      ...draft,
      content: { ...template.defaultContent },
      design: getDefaultDesign(template),
      updatedAt: new Date().toISOString(),
    });
    setErrors({});
  }, [applyDraft, draft, template]);

  const validate = useCallback((): boolean => {
    const result = invitationContentSchema.safeParse(draft.content);
    if (result.success) {
      setErrors({});
      return true;
    }
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] = issue.message;
    }
    setErrors(fieldErrors);
    return false;
  }, [draft.content]);

  const handlePhoto = useCallback(
    (file: File | undefined) => {
      setPhotoError("");
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setPhotoError(ed.photoInvalidType);
        return;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        setPhotoError(ed.photoTooLarge);
        return;
      }
      downscalePhoto(file)
        .then((photoDataUrl) => updateContent({ photoDataUrl }))
        .catch(() => setPhotoError(ed.photoInvalidType));
    },
    [updateContent, ed.photoInvalidType, ed.photoTooLarge],
  );

  const exportPng = useCallback(async () => {
    const node = previewRef.current?.querySelector<HTMLElement>("[data-invitation-card]");
    if (!node) return;
    setExporting(true);
    const grains = Array.from(node.querySelectorAll<HTMLElement>("[data-paper-grain]"));
    const grainBackgrounds = grains.map((el) => el.style.backgroundImage);
    try {
      if (grains.length) {
        const grainPng = await rasterizePaperGrain();
        grains.forEach((el) => (el.style.backgroundImage = `url("${grainPng}")`));
      }
      // The preview shrinks on short screens; keep the exported image at least 1080px wide.
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(node, { pixelRatio: Math.max(3, 1080 / (node.offsetWidth || 360)), cacheBust: true });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `thiep-cuoi-${draft.content.groomName || "chu-re"}-${draft.content.brideName || "co-dau"}.png`;
      a.click();
    } finally {
      grains.forEach((el, i) => (el.style.backgroundImage = grainBackgrounds[i]));
      setExporting(false);
    }
  }, [draft.content]);

  const publish = useCallback(async () => {
    setPublishError("");
    if (!isLoggedIn) {
      goToLogin();
      return;
    }
    if (!validate()) {
      setTab("edit");
      return;
    }
    setPublishing(true);
    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateSlug: draft.templateSlug,
          content: draft.content,
          design: draft.design,
        }),
      });
      const body: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message =
          body && typeof body === "object" && "error" in body
            ? String((body as { error: unknown }).error)
            : ed.publishErrorFallback;
        setPublishError(message);
        return;
      }
      const url =
        body && typeof body === "object" && "url" in body
          ? String((body as { url: unknown }).url)
          : "";
      setPublishedUrl(url);
    } catch {
      setPublishError(ed.networkError);
    } finally {
      setPublishing(false);
    }
  }, [draft, isLoggedIn, goToLogin, validate, ed.publishErrorFallback, ed.networkError]);

  const copyUrl = useCallback(async () => {
    if (!publishedUrl) return;
    try {
      await navigator.clipboard.writeText(publishedUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = publishedUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [publishedUrl]);

  const { content, design } = draft;
  const bodyFontFamily = (FONT_OPTIONS.find((f) => f.value === design.fontFamily) ?? FONT_OPTIONS[0]).family;
  const headingFontFamily = (FONT_OPTIONS.find((f) => f.value === design.headingFontFamily) ?? FONT_OPTIONS[0]).family;

  const controls = (
    <div className="space-y-6">
      {/* Card header text */}
      <section aria-labelledby="sec-heading">
        <h2 id="sec-heading" className="font-display text-lg font-bold text-ink">{ed.secHeading}</h2>
        <div className="mt-3 space-y-4">
          <Field label={ed.scriptLineLabel}>
            <Input
              value={content.scriptLine !== undefined ? content.scriptLine : (template.scriptLine ?? "")}
              onChange={(e) => {
                const value = e.target.value;
                const nextDecorations =
                  value.trim() && !design.decorations.includes("script-accent")
                    ? [...design.decorations, "script-accent" as Decoration]
                    : design.decorations;
                applyDraft({
                  ...draft,
                  content: { ...draft.content, scriptLine: value },
                  design: nextDecorations === design.decorations ? draft.design : { ...draft.design, decorations: nextDecorations },
                  updatedAt: new Date().toISOString(),
                });
              }}
              placeholder={ed.scriptLinePlaceholder}
            />
          </Field>
          <Field label={ed.cardTitleLabel}>
            <Input
              value={content.cardTitle !== undefined ? content.cardTitle : t.card.title}
              onChange={(e) => updateContent({ cardTitle: e.target.value })}
              placeholder={ed.cardTitlePlaceholder}
            />
          </Field>
          <Field label={ed.inviteLineLabel}>
            <Input
              value={content.inviteLine !== undefined ? content.inviteLine : t.card.inviteLine}
              onChange={(e) => updateContent({ inviteLine: e.target.value })}
              placeholder={ed.inviteLinePlaceholder}
            />
          </Field>
        </div>
      </section>

      {/* Couple */}
      <section aria-labelledby="sec-couple">
        <h2 id="sec-couple" className="font-display text-lg font-bold text-ink">{ed.secCouple}</h2>
        <div className="mt-3 space-y-4">
          <Field label={ed.groomName} error={errors.groomName}>
            <Input value={content.groomName} onChange={(e) => updateContent({ groomName: e.target.value })} placeholder={ed.groomPlaceholder} />
          </Field>
          <Field label={ed.brideName} error={errors.brideName}>
            <Input value={content.brideName} onChange={(e) => updateContent({ brideName: e.target.value })} placeholder={ed.bridePlaceholder} />
          </Field>
          <div>
            <Label>{ed.couplePhoto}</Label>
            <div className="mt-1.5 flex items-center gap-3">
              {content.photoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={content.photoDataUrl} alt={ed.uploadedPhotoAlt} className="h-16 w-16 rounded-xl object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-wash text-ink-3">
                  <ImagePlus className="h-6 w-6" aria-hidden />
                </span>
              )}
              <div className="flex flex-col gap-1.5">
                <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" aria-hidden /> {ed.uploadPhoto}
                </Button>
                {content.photoDataUrl && (
                  <Button type="button" variant="ghost" onClick={() => updateContent({ photoDataUrl: "" })}>
                    <X className="h-4 w-4" aria-hidden /> {ed.removePhoto}
                  </Button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhoto(e.target.files?.[0])}
                aria-label={ed.choosePhotoAria}
              />
            </div>
            {photoError && <p className="mt-1 text-xs text-[#9B2C2C]">{photoError}</p>}
            <p className="mt-1 text-xs text-ink-3">{ed.photoHint}</p>
          </div>
        </div>
      </section>

      {/* Wedding info */}
      <section aria-labelledby="sec-wedding">
        <h2 id="sec-wedding" className="font-display text-lg font-bold text-ink">{ed.secWedding}</h2>
        <div className="mt-3 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={ed.dateLabel} error={errors.date}>
              <Input type="date" value={content.date} onChange={(e) => updateContent({ date: e.target.value })} />
            </Field>
            <Field label={ed.timeLabel} error={errors.time}>
              <Input type="time" value={content.time} onChange={(e) => updateContent({ time: e.target.value })} />
            </Field>
          </div>
          <Field label={ed.ceremonyLabel} error={errors.ceremonyLocation}>
            <Input value={content.ceremonyLocation} onChange={(e) => updateContent({ ceremonyLocation: e.target.value })} placeholder={ed.ceremonyPlaceholder} />
          </Field>
          <Field label={ed.receptionLabel}>
            <Input value={content.receptionLocation} onChange={(e) => updateContent({ receptionLocation: e.target.value })} placeholder={ed.receptionPlaceholder} />
          </Field>
          <Field label={ed.addressLabel}>
            <Input value={content.address} onChange={(e) => updateContent({ address: e.target.value })} placeholder={ed.addressPlaceholder} />
          </Field>
          <Field label={ed.mapUrlLabel} error={errors.mapUrl}>
            <Input value={content.mapUrl} onChange={(e) => updateContent({ mapUrl: e.target.value })} placeholder={ed.mapUrlPlaceholder} inputMode="url" />
          </Field>
          <Field label={ed.notesLabel}>
            <Textarea value={content.notes} onChange={(e) => updateContent({ notes: e.target.value })} placeholder={ed.notesPlaceholder} />
          </Field>
        </div>
      </section>

      {/* Family */}
      <section aria-labelledby="sec-family">
        <h2 id="sec-family" className="font-display text-lg font-bold text-ink">{ed.secFamily}</h2>
        <div className="mt-3 space-y-4">
          <Field label={ed.groomParents}>
            <Input value={content.groomParents} onChange={(e) => updateContent({ groomParents: e.target.value })} placeholder={ed.parentsPlaceholder} />
          </Field>
          <Field label={ed.brideParents}>
            <Input value={content.brideParents} onChange={(e) => updateContent({ brideParents: e.target.value })} placeholder={ed.parentsPlaceholder} />
          </Field>
        </div>
      </section>

      {/* Design */}
      <section aria-labelledby="sec-design">
        <h2 id="sec-design" className="font-display text-lg font-bold text-ink">{ed.secDesign}</h2>
        <div className="mt-3 space-y-4">
          <div>
            <Label>{ed.themeColor}</Label>
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label={ed.themeColorAria}>
              {THEME_COLORS.map((c) => {
                const name = ed.themeColorNames[c.value] ?? c.label;
                return (
                  <button
                    key={c.value}
                    type="button"
                    title={name}
                    aria-label={`${ed.themeColorPrefix} ${name}`}
                    aria-pressed={design.themeColor === c.value}
                    onClick={() => updateDesign({ themeColor: c.value })}
                    className={cn(
                      "h-9 w-9 rounded-full border-2 transition-shadow hover:ring-2 hover:ring-moss/20",
                      design.themeColor === c.value ? "border-moss ring-2 ring-moss/20" : "border-white shadow",
                    )}
                    style={{ backgroundColor: c.value }}
                  />
                );
              })}
            </div>
          </div>
          <div>
            <Label>{ed.backgroundColor}</Label>
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label={ed.backgroundColorAria}>
              {BACKGROUNDS.map((c) => {
                const name = ed.backgroundNames[c.value] ?? c.label;
                return (
                  <button
                    key={c.value}
                    type="button"
                    title={name}
                    aria-label={`${ed.backgroundColorPrefix} ${name}`}
                    aria-pressed={design.background === c.value}
                    onClick={() => updateDesign({ background: c.value })}
                    className={cn(
                      "h-9 w-9 rounded-full border-2 transition-shadow hover:ring-2 hover:ring-moss/20",
                      design.background === c.value ? "border-moss ring-2 ring-moss/20" : "border-white shadow",
                    )}
                    style={{ backgroundColor: c.value }}
                  />
                );
              })}
            </div>
          </div>
          <Field label={ed.fontLabel}>
            <Select aria-label={ed.fontAria} value={design.fontFamily} onChange={(e) => updateDesign({ fontFamily: e.target.value as FontFamily })}>
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value} style={{ fontFamily: f.family }}>
                  {f.label} — {ed.fontTags[f.value]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={ed.headingFontLabel}>
            <Select aria-label={ed.headingFontAria} value={design.headingFontFamily} onChange={(e) => updateDesign({ headingFontFamily: e.target.value as FontFamily })}>
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value} style={{ fontFamily: f.family }}>
                  {f.label} — {ed.fontTags[f.value]}
                </option>
              ))}
            </Select>
            <div className="mt-2 rounded-xl bg-paper px-3 py-2.5 text-center ring-1 ring-rule-soft" aria-hidden>
              <p className="truncate text-lg text-ink" style={{ fontFamily: bodyFontFamily }}>
                <span style={{ fontFamily: headingFontFamily }}>{content.groomName || t.card.groomFallback}</span> &amp;{" "}
                <span style={{ fontFamily: headingFontFamily }}>{content.brideName || t.card.brideFallback}</span>
              </p>
              <p className="mt-0.5 truncate text-xs text-ink-2" style={{ fontFamily: bodyFontFamily }}>
                {ed.fontPairPreviewSubtitle}
              </p>
            </div>
          </Field>
          <SizeInput
            label={ed.nameSizeLabel}
            value={design.nameSize}
            min={NAME_SIZE_RANGE.min}
            max={NAME_SIZE_RANGE.max}
            defaultValue={DEFAULT_NAME_SIZE}
            defaultLabel={ed.defaultSizePrefix}
            sliderSuffix={ed.sliderSuffix}
            rangeFrom={ed.sizeRangeFrom}
            rangeTo={ed.sizeRangeTo}
            onChange={(nameSize) => updateDesign({ nameSize })}
          />
          <SizeInput
            label={ed.textSizeLabel}
            value={design.textSize}
            min={TEXT_SIZE_RANGE.min}
            max={TEXT_SIZE_RANGE.max}
            defaultValue={DEFAULT_TEXT_SIZE}
            defaultLabel={ed.defaultSizePrefix}
            sliderSuffix={ed.sliderSuffix}
            rangeFrom={ed.sizeRangeFrom}
            rangeTo={ed.sizeRangeTo}
            onChange={(textSize) => updateDesign({ textSize })}
          />
          <div>
            <Label>{ed.alignmentLabel}</Label>
            <div className="mt-1.5 flex gap-2" role="group" aria-label={ed.alignmentLabel}>
              {(["left", "center", "right"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={design.alignment === a}
                  onClick={() => updateDesign({ alignment: a })}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2 text-sm font-medium",
                    design.alignment === a ? "border-moss bg-moss text-paper" : "border-rule bg-white text-ink",
                  )}
                >
                  {a === "left" ? ed.alignLeft : a === "center" ? ed.alignCenter : ed.alignRight}
                </button>
              ))}
            </div>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-ink">{ed.decorationsLabel}</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_DECORATIONS.map((d) => {
                const active = design.decorations.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      updateDesign({
                        decorations: active
                          ? design.decorations.filter((x) => x !== d)
                          : [...design.decorations, d],
                      })
                    }
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      active ? "bg-brass text-ink" : "bg-white text-ink-2 ring-1 ring-rule",
                    )}
                  >
                    {ed.decorations[d]}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-ink">{ed.elementsLabel}</legend>
            <p className="mb-2 text-xs text-ink-3">{ed.elementsHint}</p>
            <div className="flex flex-wrap gap-2">
              {CARD_ELEMENT_OPTIONS.filter((el) => !el.appliesTo || el.appliesTo(template)).map((el) => {
                const visible = !design.hiddenElements.includes(el.value);
                return (
                  <button
                    key={el.value}
                    type="button"
                    aria-pressed={visible}
                    onClick={() =>
                      updateDesign({
                        hiddenElements: visible
                          ? [...design.hiddenElements, el.value]
                          : design.hiddenElements.filter((x) => x !== el.value),
                      })
                    }
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      visible ? "bg-brass text-ink" : "bg-white text-ink-3 line-through ring-1 ring-rule",
                    )}
                  >
                    {ed.cardElements[el.value]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </section>
    </div>
  );

  const preview = (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2" role="group" aria-label={ed.previewModeAria}>
        <button
          type="button"
          onClick={() => setPreviewMode("desktop")}
          aria-pressed={previewMode === "desktop"}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
            previewMode === "desktop" ? "bg-moss text-paper" : "bg-white text-ink ring-1 ring-rule",
          )}
        >
          <Monitor className="h-3.5 w-3.5" aria-hidden /> {ed.desktop}
        </button>
        <button
          type="button"
          onClick={() => setPreviewMode("mobile")}
          aria-pressed={previewMode === "mobile"}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
            previewMode === "mobile" ? "bg-moss text-paper" : "bg-white text-ink ring-1 ring-rule",
          )}
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden /> {ed.mobile}
        </button>
      </div>
      {/* On desktop the card shrinks so its 3:4 height fits next to the sticky panel chrome. */}
      <div
        ref={previewRef}
        className={cn(
          "w-full",
          previewMode === "mobile"
            ? "max-w-[360px] lg:max-w-[min(360px,max(240px,calc((100vh_-_250px)*0.75)))]"
            : "max-w-[520px] lg:max-w-[min(520px,max(240px,calc((100vh_-_250px)*0.75)))]",
        )}
      >
        <div data-invitation-card>
          <InvitationCard template={template} content={previewDraft.content} design={previewDraft.design} locale={locale} />
        </div>
      </div>
      <p className="text-center text-xs text-ink-3">{ed.livePreviewHint}</p>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            {ed.pageTitle}
          </h1>
          <p className="mt-1 text-sm text-ink-2">
            {ed.templateLabel} <span className="font-medium text-ink">{template.name}</span>
            {savedAt ? <span className="text-ink-3"> • {ed.autosavedAt} {savedAt}</span> : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={undo} disabled={past.length === 0} aria-label={ed.undo} className="px-3 py-2 sm:px-3.5 sm:py-2.5">
            <Undo2 className="h-4 w-4" aria-hidden />
          </Button>
          <Button type="button" variant="outline" onClick={redo} disabled={future.length === 0} aria-label={ed.redo} className="px-3 py-2 sm:px-3.5 sm:py-2.5">
            <Redo2 className="h-4 w-4" aria-hidden />
          </Button>
          <Button type="button" variant="outline" onClick={resetToTemplate} className="px-3.5 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">
            <RotateCcw className="h-4 w-4" aria-hidden /> {ed.reset}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="px-3.5 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
            onClick={saveDraftNow}
            disabled={savingDraft}
            aria-busy={savingDraft}
          >
            {savingDraft ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {ed.savingDraft}
              </>
            ) : justSavedDraft ? (
              <>
                <Check className="h-4 w-4 text-moss" aria-hidden /> {ed.draftSaved}
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden /> {ed.saveDraft}
              </>
            )}
          </Button>
          <Button type="button" variant="outline" onClick={exportPng} disabled={exporting} className="px-3.5 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm">
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
            {ed.exportPng}
          </Button>
          <Button type="button" variant="secondary" onClick={publish} disabled={publishing} className="w-full px-4 py-2.5 text-sm sm:w-auto sm:px-5">
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />}
            {ed.publish}
          </Button>
        </div>
      </div>

      {(publishError || draftError) && (
        <p className="mt-4 border-y border-rule py-3 text-sm text-[#9B2C2C]" role="alert">
          {publishError || draftError}
        </p>
      )}

      {publishedUrl && (
        <div className="mt-4 rounded-2xl border border-brass bg-white p-5 shadow-sm" role="status">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <Check className="h-5 w-5 text-moss" aria-hidden /> {ed.publishedTitle}
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Link2 className="h-4 w-4 text-ink-3" aria-hidden />
            <a href={publishedUrl} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-accent hover:underline">
              {publishedUrl}
            </a>
          </p>
          <div className="mt-4 flex flex-wrap items-start gap-6">
            <QrCodeImage url={publishedUrl} />
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={copyUrl}>
                <Copy className="h-4 w-4" aria-hidden /> {copied ? ed.copied : ed.copyLink}
              </Button>
              <a
                href={publishedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-brass px-5 py-2.5 text-sm font-medium text-ink hover:bg-paper"
              >
                <Eye className="h-4 w-4" aria-hidden /> {ed.viewPublic}
              </a>
              <p className="max-w-xs text-xs text-ink-3">{ed.publicHint}</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile tabs (sticky below header for quick edit/preview switching) */}
      <div className="sticky top-16 z-30 -mx-4 mt-5 border-b border-rule-soft bg-paper px-4 py-2.5 lg:hidden" role="tablist" aria-label={ed.tabSwitchAria}>
        <div className="flex gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "edit"}
            onClick={() => setTab("edit")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium transition-colors",
              tab === "edit" ? "bg-moss text-paper" : "bg-white text-ink ring-1 ring-rule",
            )}
          >
            <Pencil className="h-4 w-4" aria-hidden /> {ed.tabEdit}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "preview"}
            onClick={() => setTab("preview")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium transition-colors",
              tab === "preview" ? "bg-moss text-paper" : "bg-white text-ink ring-1 ring-rule",
            )}
          >
            <Eye className="h-4 w-4" aria-hidden /> {ed.tabPreview}
          </button>
        </div>
      </div>

      {/* Controls and preview render once: side by side on desktop, one tab at a time on mobile. */}
      <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-[380px_1fr] lg:gap-8">
        <div className={cn("rounded-2xl border border-rule-soft bg-white p-5 shadow-sm lg:block lg:p-6", tab !== "edit" && "hidden")}>
          {controls}
        </div>
        {/* Stays in view while the long controls column scrolls; scrolls internally if the viewport is short. */}
        <div
          className={cn(
            "rounded-2xl border border-rule-soft bg-wash/50 p-4 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:p-6",
            tab !== "preview" && "hidden",
          )}
        >
          {preview}
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-ink-3">
        {ed.footerGuestHint}
        {isLoggedIn ? (
          <> {ed.footerLoggedInHint}</>
        ) : (
          <>
            {" "}
            <button type="button" onClick={goToLogin} className="font-medium text-ink underline underline-offset-2">
              {ed.footerSignInLink}
            </button>{" "}
            {ed.footerSignInSuffix}
          </>
        )}
      </p>
    </div>
  );
}

// Keep draft loading helper nearby for the [id] page.
export function loadEditorDraft(id: string): InvitationDraft | undefined {
  return loadDraftById(id);
}
