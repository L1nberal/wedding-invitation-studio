import { NextRequest, NextResponse } from "next/server";
import { createInvitationSchema } from "@/lib/validation";
import { generatePublicSlug } from "@/lib/utils";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { hasPublicInvitation, savePublicInvitation } from "@/lib/publicStore";
import { getTemplateBySlug } from "@/lib/templates";
import { SITE_URL } from "@/lib/constants";
import type { PublicInvitation } from "@/lib/types";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const parsed = createInvitationSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first?.message ?? "Dữ liệu thiệp chưa hợp lệ." },
      { status: 400 },
    );
  }

  const { templateSlug, content, design } = parsed.data;
  if (!getTemplateBySlug(templateSlug)) {
    return NextResponse.json({ error: "Không tìm thấy mẫu thiệp." }, { status: 400 });
  }

  let slug = generatePublicSlug(content.groomName, content.brideName, content.date);
  const supabase = getSupabase();

  if (supabase) {
    // Ensure uniqueness against Supabase.
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data } = await supabase
        .from("invitations")
        .select("slug")
        .eq("slug", slug)
        .maybeSingle();
      if (!data) break;
      slug = generatePublicSlug(content.groomName, content.brideName, content.date);
    }
    const { error } = await supabase.from("invitations").insert({
      slug,
      template_slug: templateSlug,
      content,
      design,
      is_public: true,
    });
    if (error) {
      return NextResponse.json(
        { error: "Không thể lưu thiệp. Vui lòng thử lại sau." },
        { status: 500 },
      );
    }
  } else {
    while (hasPublicInvitation(slug)) {
      slug = generatePublicSlug(content.groomName, content.brideName, content.date);
    }
    const inv: PublicInvitation = {
      slug,
      templateSlug,
      content,
      design,
      createdAt: new Date().toISOString(),
    };
    savePublicInvitation(inv);
  }

  return NextResponse.json(
    { slug, url: `${SITE_URL}/thiep-cuoi/${slug}`, storedIn: isSupabaseConfigured() ? "supabase" : "memory" },
    { status: 201 },
  );
}
