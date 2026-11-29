import { NextRequest, NextResponse } from "next/server";
import { createInvitationSchema } from "@/lib/validation";
import { generatePublicSlug } from "@/lib/utils";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { createClient as createServerClient } from "@/lib/supabase/server";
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

  // Who is publishing? The authenticated server client reads the auth
  // cookies, so RLS sees auth.uid() = this user. Guests get null and
  // their invitation is stored with user_id NULL (see migration 002).
  // The old code used only the anon client, so auth.uid() was always
  // null and no invitation was ever linked to a user.
  let userId: string | null = null;
  let authedSupabase: Awaited<ReturnType<typeof createServerClient>> = null;
  if (isSupabaseConfigured()) {
    authedSupabase = await createServerClient();
    if (authedSupabase) {
      const {
        data: { user },
      } = await authedSupabase.auth.getUser();
      userId = user?.id ?? null;
    }
  }
  const supabase = userId && authedSupabase ? authedSupabase : getSupabase();

  let storedIn: "supabase" | "memory" = "memory";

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
    const insertRow = {
      slug,
      template_slug: templateSlug,
      content,
      design,
      is_public: true,
      user_id: userId,
    };
    let { error } = await supabase.from("invitations").insert(insertRow);
    if (error) {
      // Migration 002 (user_id column) not run yet in this Supabase
      // project: the insert fails with "column user_id does not exist".
      // Publishing must not break entirely because of that — retry
      // without user_id (the invitation is then guest-owned) and warn
      // in the server log so the missing migration is visible.
      const msg = `${error.code ?? ""} ${error.message ?? ""}`;
      const missingColumn =
        error.code === "42703" ||
        error.code === "PGRST204" ||
        (msg.includes("user_id") && msg.includes("does not exist"));
      if (missingColumn) {
        console.warn(
          "Wedly: invitations.user_id column missing — run supabase/migrations/002_invitations_user_id.sql. Publishing as guest-owned invitation.",
        );
        const retry = await supabase.from("invitations").insert({
          slug,
          template_slug: templateSlug,
          content,
          design,
          is_public: true,
        });
        error = retry.error;
        userId = null;
      }
    }

    if (error) {
      const missingTable =
        error.code === "PGRST205" ||
        error.code === "42P01" ||
        (error.message ?? "").includes("Could not find the table");
      if (missingTable) {
        console.warn(
          "Wedly: public.invitations table not found in Supabase — run supabase/migrations/001_invitations.sql and 002_invitations_user_id.sql. Falling back to local store.",
        );
      } else {
        console.error("Wedly: Supabase insert failed:", error);
        // 42501 = the API role has no INSERT privilege on the table (not an outage).
        const message =
          error.code === "42501"
            ? "Bảng invitations chưa cấp quyền ghi cho API. Hãy chạy phần GRANT trong supabase/migrations/001_invitations.sql và 003_drafts.sql trong SQL Editor."
            : "Không thể lưu thiệp. Vui lòng thử lại sau.";
        return NextResponse.json({ error: message }, { status: 500 });
      }
    } else {
      storedIn = "supabase";
    }
  }

  if (storedIn === "memory") {
    while (hasPublicInvitation(slug)) {
      slug = generatePublicSlug(content.groomName, content.brideName, content.date);
    }
    const inv: PublicInvitation = {
      slug,
      templateSlug,
      content,
      design,
      createdAt: new Date().toISOString(),
      userId,
    };
    savePublicInvitation(inv);
  }

  const origin = req.nextUrl.origin || SITE_URL;

  return NextResponse.json(
    {
      slug,
      url: `${origin}/thiep-cuoi/${slug}`,
      storedIn,
      savedForUser: userId !== null,
    },
    { status: 201 },
  );
}

/**
 * GET /api/invitations — list the logged-in user's own invitations,
 * newest first. Requires login (401 when logged out). Guests have no
 * account to list from; their drafts live in localStorage.
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Chưa cấu hình Supabase." }, { status: 503 });
  }
  const supabase = await createServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chưa cấu hình Supabase." }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Bạn cần đăng nhập để xem thiệp của mình." }, { status: 401 });
  }
  const { data, error } = await supabase
    .from("invitations")
    .select("slug, template_slug, content, design, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) {
    return NextResponse.json({ error: "Không thể tải danh sách thiệp." }, { status: 500 });
  }
  return NextResponse.json({
    invitations: (data ?? []).map((row) => ({
      slug: row.slug as string,
      templateSlug: row.template_slug as string,
      content: row.content,
      design: row.design,
      createdAt: row.created_at as string,
    })),
  });
}
