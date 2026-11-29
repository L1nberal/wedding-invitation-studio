/** Sign the current user out via our server route (no Supabase key in the browser). */
export async function signOut(): Promise<void> {
  await fetch("/auth/signout", { method: "POST" });
}
