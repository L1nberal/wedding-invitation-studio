import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { getPublicInvitation } from "@/lib/publicStore";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("invitations")
      .select("slug, template_slug, content, design, created_at")
      .eq("slug", slug)
      .eq("is_public", true)
      .maybeSingle();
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
