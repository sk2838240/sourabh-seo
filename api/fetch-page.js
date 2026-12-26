const MAX_HTML_CHARS = 3_000_000;
const FETCH_TIMEOUT_MS = 12000;

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';

// SSRF guard: never fetch localhost, private ranges, link-local/metadata, or unusual hosts
function isBlockedHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  if (!h) return true;
  if (
    h === 'localhost' ||
    h.endsWith('.localhost') ||
    h.endsWith('.local') ||
    h.endsWith('.internal') ||
    h === 'metadata.google.internal' ||
    h === '169.254.169.254' ||
    h === '169.254.169.253'
  ) {
    return true;
  }
  if (h.includes(':')) {
    // IPv6 literal: only allow global unicast space (2000::/3)
    return !/^[23][0-9a-f]{0,3}:/.test(h);
  }
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false; // ordinary public hostname
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast/reserved
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, message: 'Method not allowed.' });
    return;
  }

  const rawTarget = req.query && req.query.url ? String(req.query.url) : '';
  let target;
  try {
    target = new URL(rawTarget);
  } catch {
    res.status(400).json({ ok: false, message: 'A valid ?url= parameter is required.' });
    return;
  }
  if (!/^https?:$/.test(target.protocol)) {
    res.status(400).json({ ok: false, message: 'Only http:// and https:// URLs can be fetched.' });
    return;
  }
  if (isBlockedHost(target.hostname)) {
    res.status(400).json({ ok: false, message: 'That host cannot be fetched.' });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const upstream = await fetch(target.href, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    const contentLength = Number(upstream.headers.get('content-length') || 0);
    if (contentLength > MAX_HTML_CHARS) {
      res.status(413).json({ ok: false, message: 'That page is too large to audit.' });
      return;
    }

    const text = await upstream.text();
    const html = text.length > MAX_HTML_CHARS ? text.slice(0, MAX_HTML_CHARS) : text;

    res.status(200).json({
      ok: true,
      status: upstream.status,
      finalUrl: upstream.url || target.href,
      html,
    });
  } catch (err) {
    const timedOut = err && err.name === 'AbortError';
    res.status(502).json({
      ok: false,
      message: timedOut
        ? 'The target site took too long to respond.'
        : 'Could not fetch that URL: ' + ((err && err.message) || 'network error'),
    });
  } finally {
    clearTimeout(timer);
  }
}