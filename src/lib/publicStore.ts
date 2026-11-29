import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { PublicInvitation } from "./types";

/**
 * File-backed fallback store for published invitations.
 * Used only when Supabase is not configured.
 *
 * Why a file and not a module-level Map: in a production Next.js build,
 * route handlers and pages can be bundled into separate chunks with
 * separate module instances, so a Map written by POST /api/invitations
 * would not be visible to /thiep-cuoi/[slug]. A JSON file in the OS temp
 * directory is shared by every route in the same server instance.
 *
 * Limitation: on serverless (Vercel) the temp dir is per-instance and
 * ephemeral — configure Supabase for durable public invitations (see README).
 */
const STORE_DIR = join(tmpdir(), "wedly");
const STORE_FILE = join(STORE_DIR, "public-invitations.json");

function readAll(): Record<string, PublicInvitation> {
  try {
    if (!existsSync(STORE_FILE)) return {};
    const parsed: unknown = JSON.parse(readFileSync(STORE_FILE, "utf8"));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, PublicInvitation>;
    }
    return {};
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, PublicInvitation>): void {
  try {
    mkdirSync(STORE_DIR, { recursive: true });
    const tmp = `${STORE_FILE}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(all), "utf8");
    renameSync(tmp, STORE_FILE);
  } catch {
    // Fallback store unavailable — invitation stays unpublished.
  }
}

export function savePublicInvitation(inv: PublicInvitation): void {
  const all = readAll();
  all[inv.slug] = inv;
  writeAll(all);
}

export function getPublicInvitation(slug: string): PublicInvitation | undefined {
  return readAll()[slug];
}

export function hasPublicInvitation(slug: string): boolean {
  return slug in readAll();
}

export function listPublicInvitationsByUser(userId: string): PublicInvitation[] {
  return Object.values(readAll())
    .filter((inv) => inv.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Deletes only invitations owned by `userId`; guest-owned (userId null) ones are never removed here. */
export function deletePublicInvitation(slug: string, userId: string): boolean {
  const all = readAll();
  const target = all[slug];
  if (!target || target.userId !== userId) return false;
  delete all[slug];
  writeAll(all);
  return true;
}
