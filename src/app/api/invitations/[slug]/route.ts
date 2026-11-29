import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { deletePublicInvitation, getPublicInvitation } from "@/lib/publicStore";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = getSupabase();
  if (supabase) {
    // Owners may also read their own non-public invitations; everyone
    // else only sees public ones.
    let ownerId: string | null = null;
    const serverSupabase = await createServerClient();
    if (serverSupabase) {
      const {
        data: { user },
      } = await serverSupabase.auth.getUser();
      ownerId = user?.id ?? null;
    }
    const query = supabase
      .from("invitations")
      .select("slug, template_slug, content, design, created_at, user_id")
      .eq("slug", slug);
    const { data, error } = ownerId
      ? await query.or(`is_public.eq.true,user_id.eq.${ownerId}`).maybeSingle()
      : await query.eq("is_public", true).maybeSingle();
    if (error || !data) {
      return NextResponse.json({ error: "Không tìm thấy thiệp." }, { status: 404 });
    }
    return NextResponse.json({
      slug: data.slug as string,
      templateSlug: data.template_slug as string,
      content: data.content,
      design: data.design,
      createdAt: data.created_at as string,
    });
  }
  const inv = getPublicInvitation(slug);
  if (!inv) {
    return NextResponse.json({ error: "Không tìm thấy thiệp." }, { status: 404 });
  }
  return NextResponse.json(inv);
}

/**
 * DELETE /api/invitations/[slug] — the owner deletes their own
 * invitation. Requires login; 404 when the slug does not exist or
 * does not belong to the logged-in user (so ownership cannot be probed).
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = await createServerClient();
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
    .from("invitations")
    .delete({ count: "exact" })
    .eq("slug", slug)
    .eq("user_id", user.id);
  if (error) {
    const missingTable =
      error.code === "PGRST205" ||
      error.code === "42P01" ||
      (error.message ?? "").includes("Could not find the table");
    if (missingTable) {
      const removed = deletePublicInvitation(slug, user.id);
      if (!removed) {
        return NextResponse.json({ error: "Không tìm thấy thiệp." }, { status: 404 });
      }
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Không thể xóa thiệp." }, { status: 500 });
  }
  if (!count) {
    if (deletePublicInvitation(slug, user.id)) {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Không tìm thấy thiệp." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
