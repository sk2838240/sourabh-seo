import { useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

interface AuditCheck {
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export function HtmlAnalyzer() {
  const [html, setHtml] = useState('');
  const [result, setResult] = useState<{ score: number; checks: AuditCheck[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = () => {
    setError(null);
    if (!html.trim()) {
      setError('Paste the page HTML first (right-click the page, choose View Page Source, then copy everything).');
      return;
    }
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const checks: AuditCheck[] = [];
      const add = (label: string, status: AuditCheck['status'], detail: string) =>
        checks.push({ label, status, detail });

      const title = doc.querySelector('title')?.textContent?.trim() || '';
      add(
        'Page title',
        title ? (title.length >= 30 && title.length <= 65 ? 'pass' : 'warn') : 'fail',
        title ? `${title.length} chars: "${title.slice(0, 70)}${title.length > 70 ? '...' : ''}"` : 'No <title> tag found'
      );

      const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
      add(
        'Meta description',
        desc ? (desc.length >= 110 && desc.length <= 170 ? 'pass' : 'warn') : 'fail',
        desc ? `${desc.length} chars` : 'Missing'
      );

      const h1s = doc.querySelectorAll('h1');
      add(
        'Single H1 heading',
        h1s.length === 1 ? 'pass' : h1s.length === 0 ? 'fail' : 'warn',
        h1s.length === 0
          ? 'No H1 found'
          : h1s.length === 1
          ? `One H1: "${(h1s[0].textContent || '').trim().slice(0, 60)}"`
          : `${h1s.length} H1 tags found (use exactly one)`
      );

      const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
      add('Canonical URL', canonical ? 'pass' : 'warn', canonical || 'No canonical link found');

      const robots = doc.querySelector('meta[name="robots"]')?.getAttribute('content')?.toLowerCase() || '';
      add(
        'Indexability',
        robots.includes('noindex') ? 'fail' : 'pass',
        robots.includes('noindex') ? 'Page is marked noindex and will not rank' : 'No noindex tag found'
      );

      const ogTags = ['og:title', 'og:description', 'og:image'];
      const missingOg = ogTags.filter((t) => !doc.querySelector(`meta[property="${t}"]`));
      add(
        'Open Graph tags',
        missingOg.length === 0 ? 'pass' : 'warn',
        missingOg.length === 0 ? 'All core OG tags present' : `Missing: ${missingOg.join(', ')}`
      );

      const twitter = doc.querySelector('meta[name="twitter:card"]');
      add('Twitter card', twitter ? 'pass' : 'warn', twitter ? 'twitter:card present' : 'No twitter:card meta');

      const schemas = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'));
      const schemaTypes: string[] = [];
      schemas.forEach((s) => {
        try {
          const parsed = JSON.parse(s.textContent || '');
          const t = parsed['@type'];
          schemaTypes.push(...(Array.isArray(t) ? t : [t]).filter(Boolean));
        } catch {
          /* unparsable schema block */
        }
      });
      add(
        'Structured data (JSON-LD)',
        schemas.length === 0 ? 'warn' : 'pass',
        schemas.length === 0
          ? 'No JSON-LD schema found'
          : `${schemas.length} block(s): ${schemaTypes.join(', ') || 'unparsed'}`
      );

      const imgs = Array.from(doc.querySelectorAll('img'));
      const noAlt = imgs.filter((i) => !i.hasAttribute('alt'));
      add(
        'Image alt text',
        imgs.length === 0 ? 'warn' : noAlt.length === 0 ? 'pass' : 'warn',
        imgs.length === 0
          ? 'No images found'
          : noAlt.length === 0
          ? `All ${imgs.length} images have alt attributes`
          : `${noAlt.length} of ${imgs.length} images missing alt`
      );

      const links = Array.from(doc.querySelectorAll('a[href]'));
      const internal = links.filter((a) => (a.getAttribute('href') || '').startsWith('/'));
      const external = links.filter((a) => (a.getAttribute('href') || '').startsWith('http'));
      add(
        'Link profile',
        links.length === 0 ? 'warn' : internal.length > 0 ? 'pass' : 'warn',
        `${internal.length} internal, ${external.length} external links`
      );

      const viewport = doc.querySelector('meta[name="viewport"]');
      add(
        'Mobile viewport',
        viewport ? 'pass' : 'fail',
        viewport ? 'Viewport meta present' : 'Missing viewport meta (hurts mobile UX)'
      );

      const lang = doc.documentElement.getAttribute('lang');
      add('Language attribute', lang ? 'pass' : 'warn', lang ? `lang="${lang}"` : 'No lang attribute on <html>');

      const score = Math.round(
        (checks.reduce((s, c) => s + (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0) /
          checks.length) *
          100
      );
      setResult({ score, checks });
    } catch {
      setError('Could not parse this HTML. Check that you pasted a complete page.');
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        rows={7}
        value={html}
        onChange={(e) => setHtml(e.target.value)}
        placeholder="Paste full page HTML here (View Source, Ctrl+A, Ctrl+C)..."
        className="w-full px-4 py-3 rounded-[1.5rem] text-xs font-mono clay-input resize-none"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={analyze}
          className="px-6 py-2.5 rounded-full clay-btn-primary text-white text-sm font-semibold"
        >
          Analyze Page
        </button>
        {html && (
          <button
            type="button"
            onClick={() => {
              setHtml('');
              setResult(null);
              setError(null);
            }}
            className="px-5 py-2.5 rounded-full clay-btn-secondary text-forest text-xs font-semibold"
          >
            Clear
          </button>
        )}
      </div>
      {error && <p className="text-xs font-semibold text-[#a04120] bg-terra-soft rounded-[1.25rem] px-4 py-3">{error}</p>}

      {result && (
        <div className="rounded-[1.5rem] bg-oat/55 border border-sage/12 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-display font-bold text-base text-forest">On-page report</p>
            <span
              className={`text-sm font-bold px-3.5 py-1 rounded-full ${
                result.score >= 85
                  ? 'bg-sage-mist text-sage-deep'
                  : result.score >= 60
                  ? 'bg-oat text-stone'
                  : 'bg-terra-soft text-[#a04120]'
              }`}
            >
              {result.score}/100
            </span>
          </div>
          <div className="space-y-2">
            {result.checks.map((c) => (
              <div key={c.label} className="flex items-start gap-2.5 text-xs">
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
          <p className="text-[11px] text-stone">
            Everything runs locally in your browser. Nothing you paste is uploaded or stored.
          </p>
        </div>
      )}
    </div>
  );
}