import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Search, XCircle } from 'lucide-react';

interface AuditCheck {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

interface AuditResult {
  score: number;
  grade: string;
  checks: AuditCheck[];
  url: string;
  via: string;
  htmlSizeKb: number;
  spaShell: boolean;
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function loadPageHtml(target: string): Promise<{ html: string; via: string }> {
  const u = new URL(target);
  if (u.origin === window.location.origin) {
    const res = await fetchWithTimeout(target, 15000);
    if (!res.ok) throw new Error(`The server responded with HTTP ${res.status}.`);
    return { html: await res.text(), via: 'Fetched directly' };
  }

  // Primary: our own server-side fetcher on Vercel (no CORS restrictions, no third-party dependency)
  let serverMessage: string | null = null;
  try {
    const res = await fetchWithTimeout(`/api/fetch-page?url=${encodeURIComponent(target)}`, 20000);
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = await res.json().catch(() => null);
      if (json && json.ok && json.html) {
        const redirected = json.finalUrl && json.finalUrl !== target;
        return {
          html: json.html,
          via: redirected ? `Fetched via site server (${json.finalUrl})` : 'Fetched via site server',
        };
      }
      if (json && json.message) serverMessage = json.message;
    }
  } catch {
    // /api does not exist in local dev; fall through to public proxies
  }

  // Fallback: public reader proxies (useful in local development)
  const proxies = [
    { url: `https://api.allorigins.win/raw?url=${encodeURIComponent(target)}`, name: 'a public reader proxy' },
    { url: `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(target)}`, name: 'a backup proxy' },
  ];
  for (const proxy of proxies) {
    try {
      const res = await fetchWithTimeout(proxy.url, 20000);
      if (!res.ok) continue;
      const text = await res.text();
      if (text && text.length > 100) return { html: text, via: 'Fetched via ' + proxy.name };
    } catch {
      // try the next proxy
    }
  }

  throw new Error(serverMessage || 'FETCH_FAILED');
}

function runAudit(html: string, targetUrl: string, via: string): AuditResult {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const checks: AuditCheck[] = [];
  const add = (id: string, label: string, status: AuditCheck['status'], detail: string) =>
    checks.push({ id, label, status, detail });

  const isHttps = targetUrl.startsWith('https://');
  add('https', 'Secure (HTTPS)', isHttps ? 'pass' : 'fail', isHttps ? 'Page is served over HTTPS' : 'Page is not served over HTTPS');

  const title = doc.querySelector('title')?.textContent?.trim() || '';
  add(
    'title',
    'Title tag',
    title ? (title.length >= 30 && title.length <= 65 ? 'pass' : 'warn') : 'fail',
    title ? `${title.length} chars: "${title.slice(0, 60)}${title.length > 60 ? '...' : ''}" (aim 30-65)` : 'No <title> tag found'
  );

  const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
  add(
    'desc',
    'Meta description',
    desc ? (desc.length >= 110 && desc.length <= 170 ? 'pass' : 'warn') : 'fail',
    desc ? `${desc.length} chars (aim 110-170)` : 'Missing'
  );

  const h1s = doc.querySelectorAll('h1');
  add(
    'h1',
    'Single H1 heading',
    h1s.length === 1 ? 'pass' : h1s.length === 0 ? 'fail' : 'warn',
    h1s.length === 0 ? 'No H1 found' : h1s.length === 1 ? `One H1: "${(h1s[0].textContent || '').trim().slice(0, 60)}"` : `${h1s.length} H1 tags (use exactly one)`
  );

  const subHeads = doc.querySelectorAll('h2, h3');
  add(
    'heads',
    'Heading structure',
    subHeads.length >= 2 ? 'pass' : 'warn',
    subHeads.length >= 2 ? `${subHeads.length} H2/H3 headings organize the content` : 'Few or no H2/H3 headings for structure'
  );

  const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
  add('canonical', 'Canonical URL', canonical ? 'pass' : 'warn', canonical || 'No canonical link found');

  const robots = doc.querySelector('meta[name="robots"]')?.getAttribute('content')?.toLowerCase() || '';
  add(
    'indexable',
    'Indexability',
    robots.includes('noindex') ? 'fail' : 'pass',
    robots.includes('noindex') ? 'Page is marked noindex and will not rank' : 'No noindex tag'
  );

  const viewport = doc.querySelector('meta[name="viewport"]');
  add('viewport', 'Mobile viewport', viewport ? 'pass' : 'fail', viewport ? 'Viewport meta present' : 'Missing viewport meta (hurts mobile UX)');

  const lang = doc.documentElement.getAttribute('lang');
  add('lang', 'Language attribute', lang ? 'pass' : 'warn', lang ? `lang="${lang}"` : 'No lang attribute on <html>');

  const favicon = doc.querySelector('link[rel*="icon"]');
  add('favicon', 'Favicon', favicon ? 'pass' : 'warn', favicon ? 'Favicon present' : 'No favicon link found');

  const ogBits = ['og:title', 'og:description', 'og:image'].filter((t) => doc.querySelector(`meta[property="${t}"]`));
  add(
    'og',
    'Open Graph tags',
    ogBits.length === 3 ? 'pass' : ogBits.length > 0 ? 'warn' : 'fail',
    ogBits.length === 3 ? 'All core OG tags present' : ogBits.length > 0 ? `Missing: ${['og:title', 'og:description', 'og:image'].filter((t) => !ogBits.includes(t)).join(', ')}` : 'No Open Graph tags (social previews will be plain)'
  );

  const twitter = doc.querySelector('meta[name="twitter:card"]');
  add('twitter', 'Twitter / X card', twitter ? 'pass' : 'warn', twitter ? 'twitter:card present' : 'No twitter:card meta');

  const schemas = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'));
  const types: string[] = [];
  schemas.forEach((s) => {
    try {
      const parsed = JSON.parse(s.textContent || '');
      const t = parsed['@type'];
      types.push(...(Array.isArray(t) ? t : [t]).filter(Boolean));
    } catch {
      // unparsable block
    }
  });
  add(
    'schema',
    'Structured data (JSON-LD)',
    schemas.length === 0 ? 'warn' : 'pass',
    schemas.length === 0 ? 'No JSON-LD schema found' : `${schemas.length} block(s): ${types.join(', ') || 'unparsed'}`
  );

  const imgs = Array.from(doc.querySelectorAll('img'));
  const noAlt = imgs.filter((i) => !i.hasAttribute('alt'));
  add(
    'alt',
    'Image alt text',
    imgs.length === 0 ? 'warn' : noAlt.length === 0 ? 'pass' : 'warn',
    imgs.length === 0 ? 'No images found on this page' : noAlt.length === 0 ? `All ${imgs.length} images have alt attributes` : `${noAlt.length} of ${imgs.length} images missing alt`
  );

  const links = Array.from(doc.querySelectorAll('a[href]'));
  const internal = links.filter((a) => (a.getAttribute('href') || '').startsWith('/'));
  const external = links.filter((a) => (a.getAttribute('href') || '').startsWith('http'));
  add(
    'links',
    'Internal linking',
    internal.length >= 3 ? 'pass' : 'warn',
    `${internal.length} internal, ${external.length} external links`
  );

  const sizeKb = Math.round(html.length / 1024);
  add(
    'weight',
    'HTML weight',
    sizeKb <= 300 ? 'pass' : 'warn',
    `${sizeKb} KB of HTML${sizeKb > 300 ? ' (heavy pages slow down crawlers and users)' : ''}`
  );

  const score = Math.round(
    (checks.reduce((sum, c) => sum + (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0) / checks.length) * 100
  );
  const grade = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Needs Work' : 'Poor';
  const spaShell = Boolean(doc.querySelector('#root, [data-reactroot]'));
  return { score, grade, checks, url: targetUrl, via, htmlSizeKb: sizeKb, spaShell };
}

export function SeoAuditTool() {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [pastedHtml, setPastedHtml] = useState('');

  const normalize = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const runOnHtml = (html: string, targetUrl: string, via: string) => {
    try {
      setResult(runAudit(html, targetUrl, via));
      setError(null);
    } catch {
      setError('Could not parse the page HTML. Check the URL or paste the full source instead.');
    }
  };

  const handleAudit = async () => {
    const target = normalize(urlInput);
    if (!target) {
      setError('Enter a URL first, like https://example.com');
      return;
    }
    let parsed: URL;
    try {
      parsed = new URL(target);
    } catch {
      setError('That does not look like a valid URL.');
      return;
    }
    if (!/^https?:$/.test(parsed.protocol)) {
      setError('Only http:// and https:// URLs can be audited.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setPasteMode(false);
    try {
      const { html, via } = await loadPageHtml(target);
      runOnHtml(html, target, via);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'FETCH_FAILED';
      setPasteMode(true);
      setError(
        message === 'FETCH_FAILED'
          ? 'Could not fetch that page automatically (some sites block automated readers). Paste the page HTML below instead — right-click the page, View Source, then Ctrl+A and Ctrl+C.'
          : `${message} If it keeps failing, paste the page HTML below instead.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasteAudit = () => {
    if (!pastedHtml.trim()) {
      setError('Paste the page HTML first (View Source, then Ctrl+A and Ctrl+C).');
      return;
    }
    runOnHtml(pastedHtml, normalize(urlInput) || 'Pasted HTML', 'Audited pasted HTML');
  };

  const fixFirst = result ? result.checks.filter((c) => c.status !== 'pass').slice(0, 5) : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAudit();
          }}
          placeholder="https://your-website.com"
          className="flex-1 px-4 py-2.5 rounded-full text-sm clay-input"
          aria-label="URL to audit"
        />
        <button
          type="button"
          onClick={handleAudit}
          disabled={loading}
          className="px-6 py-2.5 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Auditing...' : 'Run Free Audit'}
        </button>
      </div>

      {loading && (
        <p className="text-xs font-semibold text-stone px-1">Fetching the page and running 16 on-page checks...</p>
      )}

      {error && (
        <p className="rounded-[1.25rem] bg-terra-soft text-[#a04120] text-xs font-semibold px-4 py-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </p>
      )}

      {pasteMode && (
        <div className="rounded-[1.5rem] bg-oat/55 border border-sage/12 p-4 space-y-2.5">
          <label className="block text-[11px] font-semibold text-stone">
            Paste the page HTML (right-click the page → View Source → Ctrl+A → Ctrl+C)
          </label>
          <textarea
            rows={5}
            value={pastedHtml}
            onChange={(e) => setPastedHtml(e.target.value)}
            placeholder="<!doctype html>..."
            className="w-full px-4 py-3 rounded-[1.25rem] text-xs font-mono clay-input resize-none"
          />
          <button
            type="button"
            onClick={handlePasteAudit}
            className="px-5 py-2.5 rounded-full clay-btn-secondary text-forest text-xs font-semibold"
          >
            Audit Pasted HTML
          </button>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="rounded-[1.75rem] bg-oat/55 border border-sage/12 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone mb-1">
                Audit result for {result.url}
              </p>
              <p className="font-display font-extrabold text-4xl text-forest leading-none">
                {result.score}
                <span className="text-lg text-stone font-bold">/100</span>
              </p>
              <p className="text-xs font-semibold text-sage-deep mt-1.5">
                {result.grade} · {result.checks.filter((c) => c.status === 'pass').length} of{' '}
                {result.checks.length} checks passed · {result.via}
              </p>
            </div>
            <div
              className={`px-4 py-2 rounded-full text-xs font-bold ${
                result.score >= 85
                  ? 'bg-sage-mist text-sage-deep'
                  : result.score >= 70
                  ? 'bg-sage-mist text-sage-deep'
                  : result.score >= 50
                  ? 'bg-oat text-stone'
                  : 'bg-terra-soft text-[#a04120]'
              }`}
            >
              {result.grade}
            </div>
          </div>

          {result.spaShell && (
            <p className="rounded-[1.25rem] bg-oat/60 border border-sage/12 text-[11px] text-stone font-semibold px-4 py-3 leading-relaxed">
              Note: this page is a JavaScript app shell. The audit reads the raw HTML that crawlers receive first —
              tags injected at runtime (canonical, Open Graph, schema) will not appear here even when the rendered
              page has them.
            </p>
          )}

          {fixFirst.length > 0 && (
            <div className="rounded-[1.5rem] bg-terra-soft/60 border border-terra/20 p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#a04120]">Fix these first</p>
              {fixFirst.map((c) => (
                <p key={c.id} className="text-xs text-[#7c3317] font-semibold">
                  {c.label}: {c.detail}
                </p>
              ))}
            </div>
          )}

          <div className="rounded-[1.5rem] bg-white border border-sage/12 p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone mb-1">All checks</p>
            {result.checks.map((c) => (
              <div key={c.id} className="flex items-start gap-2.5 text-xs">
                {c.status === 'pass' ? (
                  <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                ) : c.status === 'warn' ? (
                  <AlertTriangle className="w-4 h-4 text-terra shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-semibold text-forest">{c.label}</span>
                  <span className="text-stone"> · {c.detail}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-[1.5rem] bg-sage-mist border border-sage/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-forest font-semibold leading-relaxed">
              This tool checks on-page basics in seconds. A professional audit adds content quality, backlinks,
              competitors, Core Web Vitals field data, and a 90-day roadmap.
            </p>
            <Link
              to="/hire-me"
              className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              Get the Full Expert Audit
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      <p className="text-[11px] text-stone">
        Runs entirely in your browser. The URL you audit is only fetched to read its HTML; nothing is stored.
      </p>
    </div>
  );
}