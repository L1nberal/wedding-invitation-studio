"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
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
import type { Decoration, InvitationContent, InvitationDraft, Template } from "@/lib/types";
import { getDefaultDesign } from "@/lib/templates";
import { BACKGROUNDS, MAX_PHOTO_BYTES, THEME_COLORS } from "@/lib/constants";
import { invitationContentSchema } from "@/lib/validation";
import { loadDraftById, saveDraft } from "@/lib/drafts";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { QrCodeImage } from "@/components/QrCodeImage";
import { Button, Field, Input, Label, Select, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";

const ALL_DECORATIONS: Array<{ value: Decoration; label: string }> = [
  { value: "frame", label: "Khung viền" },
  { value: "flourish", label: "Hoa góc" },
  { value: "corner-bouquet", label: "Bó hoa góc" },
  { value: "monogram", label: "Chữ monogram" },
  { value: "song-hy", label: "Chữ Song Hỷ" },
  { value: "hearts", label: "Trái tim" },
  { value: "leaves", label: "Lá trang trí" },
  { value: "arch", label: "Khung vòm" },
  { value: "watercolor-wash", label: "Vệt màu nước" },
  { value: "wax-seal", label: "Con dấu sáp" },
  { value: "ribbon", label: "Ruy băng" },
  { value: "filigree", label: "Hoa văn filigree" },
  { value: "lace", label: "Viền ren" },
  { value: "damask", label: "Gấm damask" },
  { value: "gold-band", label: "Dải vàng kim" },
  { value: "script-accent", label: "Dòng chữ script" },
  { value: "baby-breath", label: "Hoa baby trắng" },
  { value: "clouds", label: "Mây trời" },
  { value: "barcode", label: "Mã vạch vé" },
  { value: "sakura", label: "Hoa anh đào" },
  { value: "line-art", label: "Hoa vẽ tay" },
];

interface EditorProps {
  template: Template;
  initialDraft?: InvitationDraft;
  /** True when the user is logged in — published invitations are then saved to their account. */
  isLoggedIn?: boolean;
}

type Tab = "edit" | "preview";

export function InvitationEditor({ template, initialDraft, isLoggedIn = false }: EditorProps) {
  const [draft, setDraft] = useState<InvitationDraft>(() => {
    if (initialDraft) return initialDraft;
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

  // Autosave (debounced) to localStorage.
  useEffect(() => {
    const id = setTimeout(() => {
      saveDraft(draft);
      setSavedAt(new Date().toLocaleTimeString("vi-VN"));
    }, 800);
    return () => clearTimeout(id);
  }, [draft]);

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
        setPhotoError("Vui lòng chọn một tệp ảnh (JPG, PNG, WebP…).");
        return;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        setPhotoError("Ảnh quá lớn — vui lòng chọn ảnh dưới 5 MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        updateContent({ photoDataUrl: String(reader.result ?? "") });
      };
      reader.readAsDataURL(file);
    },
    [updateContent],
  );

  const exportPng = useCallback(async () => {
    const node = previewRef.current?.querySelector<HTMLElement>("[data-invitation-card]");
    if (!node) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(node, { pixelRatio: 3, cacheBust: true });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `thiep-cuoi-${draft.content.groomName || "chu-re"}-${draft.content.brideName || "co-dau"}.png`;
      a.click();
    } finally {
      setExporting(false);
    }
  }, [draft.content]);

  const publish = useCallback(async () => {
    setPublishError("");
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
            : "Không thể xuất bản thiệp. Vui lòng thử lại.";
        setPublishError(message);
        return;
      }
      const url =
        body && typeof body === "object" && "url" in body
          ? String((body as { url: unknown }).url)
          : "";
      setPublishedUrl(url);
    } catch {
      setPublishError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setPublishing(false);
    }
  }, [draft, validate]);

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

  const controls = (
    <div className="space-y-6">
      {/* Couple */}
      <section aria-labelledby="sec-couple">
        <h2 id="sec-couple" className="font-display text-lg font-bold text-[#40362F]">Cô dâu &amp; chú rể</h2>
        <div className="mt-3 space-y-4">
          <Field label="Tên chú rể *" error={errors.groomName}>
            <Input value={content.groomName} onChange={(e) => updateContent({ groomName: e.target.value })} placeholder="Ví dụ: Minh Quân" />
          </Field>
          <Field label="Tên cô dâu *" error={errors.brideName}>
            <Input value={content.brideName} onChange={(e) => updateContent({ brideName: e.target.value })} placeholder="Ví dụ: Thu Hà" />
          </Field>
          <div>
            <Label>Ảnh cưới của hai bạn</Label>
            <div className="mt-1.5 flex items-center gap-3">
              {content.photoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={content.photoDataUrl} alt="Ảnh cưới đã tải lên" className="h-16 w-16 rounded-xl object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#F1EAD9] text-[#8A7B6C]">
                  <ImagePlus className="h-6 w-6" aria-hidden />
                </span>
              )}
              <div className="flex flex-col gap-1.5">
                <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" aria-hidden /> Tải ảnh lên
                </Button>
                {content.photoDataUrl && (
                  <Button type="button" variant="ghost" onClick={() => updateContent({ photoDataUrl: "" })}>
                    <X className="h-4 w-4" aria-hidden /> Gỡ ảnh
                  </Button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhoto(e.target.files?.[0])}
                aria-label="Chọn ảnh cưới"
              />
            </div>
            {photoError && <p className="mt-1 text-xs text-[#9B2C2C]">{photoError}</p>}
            <p className="mt-1 text-xs text-[#8A7B6C]">Ảnh JPG/PNG/WebP, tối đa 5 MB. Ảnh chỉ lưu trong bản nháp của bạn.</p>
          </div>
        </div>
      </section>

      {/* Wedding info */}
      <section aria-labelledby="sec-wedding">
        <h2 id="sec-wedding" className="font-display text-lg font-bold text-[#40362F]">Thông tin lễ cưới</h2>
        <div className="mt-3 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ngày cưới *" error={errors.date}>
              <Input type="date" value={content.date} onChange={(e) => updateContent({ date: e.target.value })} />
            </Field>
            <Field label="Giờ *" error={errors.time}>
              <Input type="time" value={content.time} onChange={(e) => updateContent({ time: e.target.value })} />
            </Field>
          </div>
          <Field label="Địa điểm lễ cưới *" error={errors.ceremonyLocation}>
            <Input value={content.ceremonyLocation} onChange={(e) => updateContent({ ceremonyLocation: e.target.value })} placeholder="Ví dụ: Nhà thờ Lớn Hà Nội" />
          </Field>
          <Field label="Địa điểm tiệc cưới">
            <Input value={content.receptionLocation} onChange={(e) => updateContent({ receptionLocation: e.target.value })} placeholder="Ví dụ: Trung tâm tiệc cưới Trống Đồng" />
          </Field>
          <Field label="Địa chỉ">
            <Input value={content.address} onChange={(e) => updateContent({ address: e.target.value })} placeholder="Số nhà, đường, quận/huyện, tỉnh/thành" />
          </Field>
          <Field label="Lời nhắn thêm">
            <Textarea value={content.notes} onChange={(e) => updateContent({ notes: e.target.value })} placeholder="Ví dụ: Sự hiện diện của quý khách là niềm vinh hạnh…" />
          </Field>
        </div>
      </section>

      {/* Family */}
      <section aria-labelledby="sec-family">
        <h2 id="sec-family" className="font-display text-lg font-bold text-[#40362F]">Gia đình hai bên</h2>
        <div className="mt-3 space-y-4">
          <Field label="Song thân nhà trai">
            <Input value={content.groomParents} onChange={(e) => updateContent({ groomParents: e.target.value })} placeholder="Ông … & Bà …" />
          </Field>
          <Field label="Song thân nhà gái">
            <Input value={content.brideParents} onChange={(e) => updateContent({ brideParents: e.target.value })} placeholder="Ông … & Bà …" />
          </Field>
        </div>
      </section>

      {/* Design */}
      <section aria-labelledby="sec-design">
        <h2 id="sec-design" className="font-display text-lg font-bold text-[#40362F]">Thiết kế</h2>
        <div className="mt-3 space-y-4">
          <div>
            <Label>Màu chủ đạo</Label>
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Chọn màu chủ đạo">
              {THEME_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  aria-label={`Màu chủ đạo: ${c.label}`}
                  aria-pressed={design.themeColor === c.value}
                  onClick={() => updateDesign({ themeColor: c.value })}
                  className={cn(
                    "h-9 w-9 rounded-full border-2 transition-transform hover:scale-110",
                    design.themeColor === c.value ? "border-[#40362F] ring-2 ring-[#40362F]/20" : "border-white shadow",
                  )}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          </div>
          <div>
            <Label>Màu nền thiệp</Label>
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Chọn màu nền thiệp">
              {BACKGROUNDS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  aria-label={`Màu nền: ${c.label}`}
                  aria-pressed={design.background === c.value}
                  onClick={() => updateDesign({ background: c.value })}
                  className={cn(
                    "h-9 w-9 rounded-full border-2 transition-transform hover:scale-110",
                    design.background === c.value ? "border-[#40362F] ring-2 ring-[#40362F]/20" : "border-white shadow",
                  )}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phông chữ">
              <Select value={design.fontFamily} onChange={(e) => updateDesign({ fontFamily: e.target.value as "serif" | "sans" })}>
                <option value="serif">Serif cổ điển</option>
                <option value="sans">Sans hiện đại</option>
              </Select>
            </Field>
            <Field label="Cỡ chữ tên">
              <Select value={design.fontSize} onChange={(e) => updateDesign({ fontSize: e.target.value as "sm" | "md" | "lg" })}>
                <option value="sm">Nhỏ</option>
                <option value="md">Vừa</option>
                <option value="lg">Lớn</option>
              </Select>
            </Field>
          </div>
          <div>
            <Label>Căn lề văn bản</Label>
            <div className="mt-1.5 flex gap-2" role="group" aria-label="Căn lề văn bản">
              {(["left", "center", "right"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={design.alignment === a}
                  onClick={() => updateDesign({ alignment: a })}
                  className={cn(
                    "flex-1 rounded-xl border px-3 py-2 text-sm font-medium",
                    design.alignment === a ? "border-[#40362F] bg-[#40362F] text-[#FAF7F0]" : "border-[#E5DCC8] bg-white text-[#40362F]",
                  )}
                >
                  {a === "left" ? "Trái" : a === "center" ? "Giữa" : "Phải"}
                </button>
              ))}
            </div>
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-[#40362F]">Họa tiết trang trí</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_DECORATIONS.map((d) => {
                const active = design.decorations.includes(d.value);
                return (
                  <button
                    key={d.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      updateDesign({
                        decorations: active
                          ? design.decorations.filter((x) => x !== d.value)
                          : [...design.decorations, d.value],
                      })
                    }
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      active ? "bg-[#D6BD91] text-[#40362F]" : "bg-white text-[#6B5B4E] ring-1 ring-[#E5DCC8]",
                    )}
                  >
                    {d.label}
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
      <div className="flex items-center gap-2" role="group" aria-label="Chế độ xem trước">
        <button
          type="button"
          onClick={() => setPreviewMode("desktop")}
          aria-pressed={previewMode === "desktop"}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
            previewMode === "desktop" ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8]",
          )}
        >
          <Monitor className="h-3.5 w-3.5" aria-hidden /> Máy tính
        </button>
        <button
          type="button"
          onClick={() => setPreviewMode("mobile")}
          aria-pressed={previewMode === "mobile"}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
            previewMode === "mobile" ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8]",
          )}
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden /> Điện thoại
        </button>
      </div>
      <div ref={previewRef} className={cn("w-full", previewMode === "mobile" ? "max-w-[360px]" : "max-w-[520px]")}>
        <div data-invitation-card>
          <InvitationCard template={template} content={content} design={design} />
        </div>
      </div>
      <p className="text-center text-xs text-[#8A7B6C]">
        Xem trước trực tiếp — mọi thay đổi bên trái cập nhật ngay tại đây.
      </p>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#40362F] sm:text-3xl">
            Thiết kế thiệp cưới
          </h1>
          <p className="mt-1 text-sm text-[#6B5B4E]">
            Mẫu: <span className="font-medium text-[#40362F]">{template.name}</span>
            {savedAt ? <span className="text-[#8A7B6C]"> • Đã tự động lưu nháp lúc {savedAt}</span> : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={undo} disabled={past.length === 0} aria-label="Hoàn tác">
            <Undo2 className="h-4 w-4" aria-hidden />
          </Button>
          <Button type="button" variant="outline" onClick={redo} disabled={future.length === 0} aria-label="Làm lại">
            <Redo2 className="h-4 w-4" aria-hidden />
          </Button>
          <Button type="button" variant="outline" onClick={resetToTemplate}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Đặt lại mẫu
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              saveDraft(draft);
              setSavedAt(new Date().toLocaleTimeString("vi-VN"));
            }}
          >
            <Save className="h-4 w-4" aria-hidden /> Lưu nháp
          </Button>
          <Button type="button" variant="outline" onClick={exportPng} disabled={exporting}>
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
            Xuất PNG
          </Button>
          <Button type="button" variant="secondary" onClick={publish} disabled={publishing}>
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />}
            Xuất bản &amp; chia sẻ
          </Button>
        </div>
      </div>

      {publishError && (
        <p className="mt-4 rounded-xl border border-[#E5B4B4] bg-[#FDF0F0] px-4 py-3 text-sm text-[#9B2C2C]" role="alert">
          {publishError}
        </p>
      )}

      {publishedUrl && (
        <div className="mt-4 rounded-2xl border border-[#D6BD91] bg-white p-5 shadow-sm" role="status">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#40362F]">
            <Check className="h-5 w-5 text-[#7A8F7D]" aria-hidden /> Thiệp của bạn đã xuất bản!
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Link2 className="h-4 w-4 text-[#8A7B6C]" aria-hidden />
            <a href={publishedUrl} target="_blank" rel="noopener noreferrer" className="break-all font-medium text-[#8A6D2B] hover:underline">
              {publishedUrl}
            </a>
          </p>
          <div className="mt-4 flex flex-wrap items-start gap-6">
            <QrCodeImage url={publishedUrl} />
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={copyUrl}>
                <Copy className="h-4 w-4" aria-hidden /> {copied ? "Đã sao chép!" : "Sao chép link"}
              </Button>
              <a
                href={publishedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D6BD91] px-5 py-2.5 text-sm font-medium text-[#40362F] hover:bg-[#FAF7F0]"
              >
                <Eye className="h-4 w-4" aria-hidden /> Xem thiệp công khai
              </a>
              <p className="max-w-xs text-xs text-[#8A7B6C]">
                Bất kỳ ai có link hoặc quét mã QR đều xem được thiệp — không cần đăng nhập.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile tabs */}
      <div className="mt-6 flex gap-2 lg:hidden" role="tablist" aria-label="Chuyển đổi chỉnh sửa và xem trước">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "edit"}
          onClick={() => setTab("edit")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium",
            tab === "edit" ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8]",
          )}
        >
          <Pencil className="h-4 w-4" aria-hidden /> Chỉnh sửa
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "preview"}
          onClick={() => setTab("preview")}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium",
            tab === "preview" ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8]",
          )}
        >
          <Eye className="h-4 w-4" aria-hidden /> Xem trước
        </button>
      </div>

      {/* Desktop layout */}
      <div className="mt-6 hidden gap-8 lg:grid lg:grid-cols-[380px_1fr]">
        <div className="rounded-2xl border border-[#EDE4D3] bg-white p-6 shadow-sm">{controls}</div>
        <div className="rounded-2xl border border-[#EDE4D3] bg-[#F1EAD9]/50 p-6">{preview}</div>
      </div>

      {/* Mobile layout */}
      <div className="mt-4 lg:hidden">
        {tab === "edit" ? (
          <div className="rounded-2xl border border-[#EDE4D3] bg-white p-5 shadow-sm">{controls}</div>
        ) : (
          <div className="rounded-2xl border border-[#EDE4D3] bg-[#F1EAD9]/50 p-4">{preview}</div>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-[#8A7B6C]">
        Bản nháp được lưu tự động trên trình duyệt này. Ấn “Xuất bản &amp; chia sẻ” để tạo link công khai cho thiệp.
        {isLoggedIn ? (
          <> Thiệp xuất bản sẽ được lưu vào tài khoản của bạn — xem lại tại “Thiệp của tôi”.</>
        ) : (
          <>
            {" "}
            <a href="/dang-nhap" className="font-medium text-[#40362F] underline underline-offset-2">
              Đăng nhập
            </a>{" "}
            để lưu thiệp vào tài khoản và mở lại trên thiết bị khác.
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
