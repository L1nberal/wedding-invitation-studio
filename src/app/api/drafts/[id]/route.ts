import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { InvitationDraft } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

/** GET /api/drafts/[id] — one of the logged-in user's drafts. 404 for other users' drafts too. */
export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Không tìm thấy bản nháp." }, { status: 404 });
  }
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
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    console.error("Wedly: failed to load draft:", error);
    return NextResponse.json({ error: "Không tải được bản nháp." }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Không tìm thấy bản nháp." }, { status: 404 });
  }

  const draft: InvitationDraft = {
    id: data.id as string,
    templateSlug: data.template_slug as string,
    content: data.content as InvitationDraft["content"],
    design: data.design as InvitationDraft["design"],
    updatedAt: data.updated_at as string,
  };
  return NextResponse.json(draft);
}

/** DELETE /api/drafts/[id] — delete one of the logged-in user's drafts. */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Không tìm thấy bản nháp." }, { status: 404 });
  }
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chưa cấu hình Supabase." }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Bạn cần đăng nhập." }, { status: 401 });
  }

  const { error, count } = await supabase
    .from("drafts")
    .delete({ count: "exact" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    console.error("Wedly: failed to delete draft:", error);
    return NextResponse.json({ error: "Không thể xóa bản nháp." }, { status: 500 });
  }
  if (!count) {
    return NextResponse.json({ error: "Không tìm thấy bản nháp." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
