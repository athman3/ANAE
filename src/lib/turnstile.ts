import 'server-only';

type Verification = 'valid' | 'invalid' | 'unavailable';

export function getContactSiteKey(): string | null {
  const { NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY } = process.env;
  const siteKey = NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const secret = TURNSTILE_SECRET_KEY?.trim();
  return siteKey && secret && siteKey !== secret ? siteKey : null;
}

export async function verifyContactToken(token: unknown): Promise<Verification> {
  if (typeof token !== 'string' || token.length > 2048 || !token.trim()) return 'invalid';

  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret || !getContactSiteKey()) return 'unavailable';

  try {
    const { hostname } = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://asociacionanae.org');
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return 'unavailable';

    const result = await response.json();
    if (result?.success !== true || result.action !== 'contact') return 'invalid';
    return result.hostname === hostname || result.hostname === `www.${hostname}`
      ? 'valid'
      : 'invalid';
  } catch {
    return 'unavailable';
  }
}
