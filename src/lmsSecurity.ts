import type { AchievementTier, UploadedAttachment } from './lmsTypes';

const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'pdf', 'doc', 'docx']);
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB limit for browser storage safety

export function createId(prefix: string): string {
  const rnd =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rnd}`;
}

export function createSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2, 14);
}

export function generateJoinCode(existingCodes: string[]): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = new Set(existingCodes.map(c => c.toUpperCase()));
  for (let attempt = 0; attempt < 40; attempt++) {
    let code = 'CHM-';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!taken.has(code)) return code;
  }
  return `CHM-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export async function hashSecret(secret: string, salt: string): Promise<string> {
  const normalized = `${salt}::${secret}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for non-secure test contexts lacking subtle crypto
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fb-${(hash >>> 0).toString(16)}`;
}

export async function verifySecret(secret: string, salt: string, expectedHash: string): Promise<boolean> {
  const actual = await hashSecret(secret, salt);
  return actual === expectedHash;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeExternalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    /* invalid url */
  }
  return null;
}

export async function validateAndReadAttachment(
  file: File,
  lang: 'ar' | 'en' = 'ar',
): Promise<{ ok: true; attachment: UploadedAttachment } | { ok: false; error: string }> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error:
        lang === 'ar'
          ? `صيغة الملف "${file.name}" غير مدعومة. الصيغ المسموحة: صور (PNG/JPG/WebP) أو PDF أو Word.`
          : `Unsupported file type "${file.name}". Allowed: PNG, JPG, WebP, PDF, DOC, DOCX.`,
    };
  }
  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      error:
        lang === 'ar'
          ? `حجم الملف "${file.name}" يتجاوز الحد المسموح (2 ميجابايت).`
          : `File "${file.name}" exceeds the 2 MB limit.`,
    };
  }

  const dataUrl = await new Promise<string | undefined>(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });

  return {
    ok: true,
    attachment: {
      id: createId('att'),
      name: file.name.slice(0, 120),
      mimeType: file.type || `application/${ext}`,
      sizeBytes: file.size,
      dataUrl,
    },
  };
}

export function classifyAchievementTier(
  percentage: number,
  thresholds: { extending: number; proficient: number; developing: number },
): AchievementTier {
  if (percentage >= thresholds.extending) return 'Extending';
  if (percentage >= thresholds.proficient) return 'Proficient';
  if (percentage >= thresholds.developing) return 'Developing';
  return 'Emerging';
}

export function exportTabularCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (cell: string | number) => `"${String(cell ?? '').replace(/"/g, '""')}"`;
  const csv = '\uFEFF' + [headers.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportTabularExcel(
  filename: string,
  title: string,
  headers: string[],
  rows: (string | number)[][],
) {
  const escapeXml = (s: string | number) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const headerCells = headers.map(h => `<th>${escapeXml(h)}</th>`).join('');
  const bodyRows = rows
    .map(r => `<tr>${r.map(c => `<td>${escapeXml(c)}</td>`).join('')}</tr>`)
    .join('');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" dir="rtl">
<head><meta charset="UTF-8"><title>${escapeXml(title)}</title></head>
<body>
  <h3>${escapeXml(title)} — إعداد المعلم: عمر فرج الله</h3>
  <table border="1"><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
