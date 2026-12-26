/**
 * Validates and normalizes URLs used in media elements, links, and Firestore writes.
 * Blocks executable schemes (javascript:, vbscript:, data:) and insecure http: links.
 */
export function isValidHttpsUrl(raw: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
    if (parsed.username || parsed.password) return false;
    return raw.trim().length <= 1000;
  } catch {
    return false;
  }
}

export function sanitizeHttpsUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return isValidHttpsUrl(trimmed) ? trimmed : '';
}

export function sanitizeMediaUrl(raw?: string, allowBlob = true): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (allowBlob && trimmed.startsWith('blob:')) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'blob:' ? trimmed : '';
    } catch {
      return '';
    }
  }
  return isValidHttpsUrl(trimmed) ? trimmed : '';
}

export function sanitizeSlug(raw: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return cleaned || 'my-trail';
}
