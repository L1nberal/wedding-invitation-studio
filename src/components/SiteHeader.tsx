import type { AuthUserInfo } from "@/components/AuthButton";
import { HeaderNav } from "@/components/HeaderNav";
import { SiteFooter, SiteLogo } from "@/components/SiteChrome";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/supabase/server";

export { SiteFooter };

export async function SiteHeader() {
  const configured = isSupabaseConfigured();
  const supabaseUser = await getCurrentUser();
  const user: AuthUserInfo | null = supabaseUser
    ? {
        name:
          (supabaseUser.user_metadata?.full_name as string | undefined) ??
          (supabaseUser.user_metadata?.name as string | undefined) ??
          supabaseUser.email?.split("@")[0] ??
          "You",
        email: supabaseUser.email ?? "",
        avatarUrl:
          (supabaseUser.user_metadata?.avatar_url as string | undefined) ??
          (supabaseUser.user_metadata?.picture as string | undefined) ??
          null,
      }
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EDE4D3] bg-[#FAF7F0]/95 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <SiteLogo />
        <HeaderNav user={user} configured={configured} />
      </div>
    </header>
  );
}
