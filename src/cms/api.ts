/**
 * Klient k serverovému API (PHP).
 *
 * Relácia beží na httpOnly cookie, ktorú JavaScript zámerne nevidí — preto
 * si tu držíme len CSRF token, ktorý server vydá pri prihlásení a vyžaduje
 * ho pri každej zmenovej požiadavke.
 */

import type { SiteContent } from "./types";

const BASE = "/api";

let csrf = "";

export type ApiError = {
  ok: false;
  code: string;
  error: string;
  fields?: Record<string, string>;
  retryAfter?: number;
  remaining?: number;
  currentRevision?: string;
};

export type ApiResult<T> = ({ ok: true } & T) | ApiError;

/** Server nebeží / vracia HTML namiesto JSON (typicky vývoj bez PHP). */
export const OFFLINE: ApiError = {
  ok: false,
  code: "offline",
  error: "Server nie je dostupný. Skontrolujte, či beží PHP a či je web nasadený.",
};

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/${path}`, {
      credentials: "same-origin",
      cache: "no-store",
      ...init,
    });
  } catch {
    return OFFLINE;
  }

  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    // Vo vývoji bez PHP vráti Vite zdrojový kód .php ako text.
    return OFFLINE;
  }

  if (typeof data !== "object" || data === null) return OFFLINE;
  return data as ApiResult<T>;
}

function post<T>(path: string, body: Record<string, unknown>): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (csrf) headers["X-CSRF-Token"] = csrf;
  return request<T>(path, { method: "POST", headers, body: JSON.stringify(body) });
}

function get<T>(path: string): Promise<ApiResult<T>> {
  return request<T>(path);
}

export function isOk<T>(r: ApiResult<T>): r is { ok: true } & T {
  return r.ok === true;
}

/* ── Prihlásenie ──────────────────────────────────────────────── */

export type AuthState = {
  user: string | null;
  csrf: string | null;
  turnstileKey: string;
  hasUsers: boolean;
  totpEnabled: boolean;
};

export async function authState(): Promise<ApiResult<AuthState>> {
  const r = await get<AuthState>("auth.php");
  if (isOk(r) && r.csrf) csrf = r.csrf;
  return r;
}

export async function login(input: {
  username: string;
  password: string;
  totp?: string;
  turnstile?: string;
}): Promise<ApiResult<{ user: string; csrf: string; totpEnabled: boolean }>> {
  const r = await post<{ user: string; csrf: string; totpEnabled: boolean }>("auth.php", {
    action: "login",
    ...input,
  });
  if (isOk(r)) csrf = r.csrf;
  return r;
}

export async function logout(): Promise<void> {
  await post("auth.php", { action: "logout" });
  csrf = "";
}

export function changePassword(current: string, next: string) {
  return post("auth.php", { action: "password", current, next });
}

/* ── Dvojfázové overenie ──────────────────────────────────────── */

export function totpInit() {
  return post<{ secret: string; uri: string }>("auth.php", { action: "totp-init" });
}
export function totpEnable(code: string) {
  return post("auth.php", { action: "totp-enable", code });
}
export function totpDisable(password: string) {
  return post("auth.php", { action: "totp-disable", password });
}

/* ── Účty ─────────────────────────────────────────────────────── */

export type AdminUser = {
  username: string;
  label: string;
  email: string;
  totp: boolean;
  lastLogin: string | null;
};

export function listUsers() {
  return post<{ users: AdminUser[]; me: string }>("auth.php", { action: "users" });
}
export function createUser(input: { username: string; password: string; email: string; label: string }) {
  return post("auth.php", { action: "user-create", ...input });
}
export function deleteUser(username: string) {
  return post("auth.php", { action: "user-delete", username });
}

/* ── Publikovanie ─────────────────────────────────────────────── */

export type PublishState = {
  revision: string;
  publishedAt: string | null;
  /** `guarded` = na serveri leží značka údržby, teda clona naozaj beží. */
  maintenance?: { guarded: boolean };
};

export function publishState() {
  return get<PublishState>("publish.php");
}

export function publish(input: {
  content: SiteContent;
  baseRevision?: string;
  note?: string;
  force?: boolean;
}) {
  return post<{
    publishedAt: string;
    backup: string;
    kept: number;
    removed: number;
    maintenance?: { active: boolean; guarded: boolean };
  }>(
    "publish.php",
    input as unknown as Record<string, unknown>,
  );
}

/* ── Zálohy ───────────────────────────────────────────────────── */

export type Backup = {
  file: string;
  created: string;
  author: string;
  size: number;
  note: string;
};

export function listBackups() {
  return get<{ items: Backup[]; keep: number }>("backups.php");
}
export function previewBackup(file: string) {
  return post<{ content: Partial<SiteContent> }>("backups.php", { action: "preview", file });
}
export function restoreBackup(file: string) {
  return post<{ restoredAt: string }>("backups.php", { action: "restore", file });
}
export function deleteBackup(file: string) {
  return post<{ items: Backup[] }>("backups.php", { action: "delete", file });
}

/* ── Kontaktný formulár ───────────────────────────────────────── */

export function sendContact(input: {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  consent: boolean;
  website: string;
  elapsed: number;
  turnstile: string;
}) {
  return post<{ delivered: boolean }>("contact.php", input);
}

/* ── Obrázky ──────────────────────────────────────────────────── */

export type MediaItem = { file: string; url: string; size: number; created: string };

export function listMedia() {
  return request<{ items: MediaItem[] }>("media.php");
}

/**
 * Nahrá obrázok.
 *
 * Ide zámerne cez FormData, nie cez JSON — `Content-Type` nastavuje
 * prehliadač sám aj s hranicou častí, preto ho tu NESMIEME prepisovať.
 */
/**
 * Pripraví fotku na nahratie: zmenší ju, otočí podľa EXIF a prevedie na JPG.
 *
 * Fotka z telefónu má bežne 5–12 MB a iPhone ju ukladá ako HEIC, čo server
 * neprijme. Človek by dostal chybu, s ktorou si nevie rady.
 */
async function pripravFotku(file: File): Promise<File> {
  const MAX = 2400;
  if (/^image\/(gif|svg)/.test(file.type)) return file;
  try {
    const b = await createImageBitmap(file, { imageOrientation: "from-image" });
    const pomer = Math.min(1, MAX / Math.max(b.width, b.height));
    const zname = /^image\/(jpeg|png|webp)$/.test(file.type);
    if (pomer === 1 && zname && file.size < 2_500_000) return file;
    const c = document.createElement("canvas");
    c.width = Math.round(b.width * pomer);
    c.height = Math.round(b.height * pomer);
    const ctx = c.getContext("2d")!;
    const typ = file.type === "image/png" ? "image/png" : "image/jpeg";
    ctx.drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, typ, 0.86));
    return blob ? new File([blob], typ === "image/png" ? "foto.png" : "foto.jpg", { type: typ }) : file;
  } catch {
    return file;
  }
}

export async function uploadMedia(povodny: File) {
  const file = await pripravFotku(povodny);
  const fd = new FormData();
  fd.append("file", file);
  return request<{ file: string; url: string; width: number; height: number; size: number }>(
    "media.php",
    { method: "POST", body: fd, headers: csrf ? { "X-CSRF-Token": csrf } : {} },
  );
}

export function deleteMedia(file: string) {
  return post<{ items: MediaItem[] }>("media.php", { action: "delete", file });
}
