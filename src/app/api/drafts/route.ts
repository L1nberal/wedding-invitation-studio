import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getTemplateBySlug } from "@/lib/templates";
import { draftBodySchema } from "@/lib/validation";
import type { InvitationDraft } from "@/lib/types";

const MISSING_TABLE_MESSAGE =
  "Chưa tạo bảng drafts trong Supabase. Hãy chạy supabase/migrations/003_drafts.sql trong SQL Editor.";

const MISSING_GRANT_MESSAGE =
  "Bảng drafts chưa cấp quyền cho tài khoản đăng nhập. Hãy chạy lại phần GRANT ở cuối supabase/migrations/003_drafts.sql trong SQL Editor.";

interface SupabaseErrorLike {
  code?: string;
  message?: string;
}

function isMissingTable(error: SupabaseErrorLike): boolean {
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    (error.message ?? "").includes("Could not find the table")
  );
}

function isMissingGrant(error: SupabaseErrorLike): boolean {
  return error.code === "42501";
}

/** GET /api/drafts — the logged-in user's drafts, most recently saved first. */
export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chưa cấu hình Supabase." }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Bạn cần đăng nhập để xem bản nháp." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("drafts")
    .select("id, template_slug, content, design, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("Wedly: failed to load drafts:", error.code, error.message);
    const message = isMissingTable(error)
      ? MISSING_TABLE_MESSAGE
      : isMissingGrant(error)
        ? MISSING_GRANT_MESSAGE
        : "Không tải được bản nháp.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  const drafts: InvitationDraft[] = (data ?? []).map((row) => ({
    id: row.id as string,
    templateSlug: row.template_slug as string,
    content: row.content as InvitationDraft["content"],
    design: row.design as InvitationDraft["design"],
    updatedAt: row.updated_at as string,
  }));
  return NextResponse.json({ drafts });
}

/** PUT /api/drafts — create or update one of the user's drafts (upsert by id). */
export async function PUT(req: NextRequest) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chưa cấu hình Supabase." }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Bạn cần đăng nhập để lưu bản nháp." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }
  const parsed = draftBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu bản nháp chưa hợp lệ." },
      { status: 400 },
    );
  }
  const { id, templateSlug, content, design } = parsed.data;
  if (!getTemplateBySlug(templateSlug)) {
    return NextResponse.json({ error: "Không tìm thấy mẫu thiệp." }, { status: 400 });
  }

  const { error } = await supabase.from("drafts").upsert(
    {
      id,
      user_id: user.id,
      template_slug: templateSlug,
      content,
      design,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (error) {
    console.error("Wedly: failed to save draft:", error.code, error.message, error.details ?? "");
    const message = isMissingTable(error)
      ? MISSING_TABLE_MESSAGE
      : isMissingGrant(error)
        ? MISSING_GRANT_MESSAGE
        : "Không thể lưu bản nháp lên server. Vui lòng thử lại.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
