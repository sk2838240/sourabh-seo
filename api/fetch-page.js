const MAX_HTML_CHARS = 3_000_000;
const FETCH_TIMEOUT_MS = 12000;

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';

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