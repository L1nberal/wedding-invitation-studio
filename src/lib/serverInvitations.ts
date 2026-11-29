import { getSupabase } from "./supabase";
import { getPublicInvitation } from "./publicStore";
import type { PublicInvitation } from "./types";

/** Server-side lookup of a published invitation: Supabase when configured, else the in-memory fallback. */
export async function getPublicInvitationBySlug(
  slug: string,
): Promise<PublicInvitation | null> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("invitations")
      .select("slug, template_slug, content, design, created_at")
      .eq("slug", slug)
      .eq("is_public", true)
      .maybeSingle();
    if (!error && data) {
      return {
        slug: data.slug as string,
        templateSlug: data.template_slug as string,
        content: data.content as unknown as PublicInvitation["content"],
        design: data.design as unknown as PublicInvitation["design"],
        createdAt: data.created_at as string,
      };
    }
  }
  return getPublicInvitation(slug) ?? null;
}
