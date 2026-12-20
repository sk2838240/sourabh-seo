import { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Globe, Plus, Trash2 } from 'lucide-react';

interface HrefRow {
  id: string;
  lang: string;
  region: string;
  url: string;
}

const LANG_RE = /^[a-zA-Z]{2,3}$/;
const REGION_RE = /^[a-zA-Z]{2}$/;

let rowSeq = 0;
const newRow = (lang = '', region = '', url = ''): HrefRow => ({
  id: `href-${Date.now()}-${rowSeq++}`,
  lang,
  region,
  url,
});

export function HreflangGenerator() {
  const [rows, setRows] = useState<HrefRow[]>([
    newRow('en', '', 'https://your-site.com/'),
    newRow('fr', '', 'https://your-site.com/fr/'),
  ]);
  const [useXDefault, setUseXDefault] = useState(true);
  const [xDefaultUrl, setXDefaultUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const update = (id: string, patch: Partial<HrefRow>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const validation = useMemo(() => {
    const warnings: string[] = [];
    const seenCodes = new Map<string, number>();
    rows.forEach((r, i) => {
      const label = `Row ${i + 1}`;
      if (!r.lang.trim() && !r.url.trim()) return;
      if (!LANG_RE.test(r.lang.trim())) warnings.push(`${label}: language code "${r.lang}" should be 2–3 letters (e.g. en, hi, pt).`);
      if (r.region.trim() && !REGION_RE.test(r.region.trim()))
        warnings.push(`${label}: region code "${r.region}" should be 2 letters (e.g. US, IN, GB).`);
      if (r.url.trim() && !/^https?:\/\//i.test(r.url.trim()))
        warnings.push(`${label}: URL should start with https://`);
      const code = (r.region.trim() ? `${r.lang.trim().toLowerCase()}-${r.region.trim().toUpperCase()}` : r.lang.trim().toLowerCase());
      if (code) seenCodes.set(code, (seenCodes.get(code) || 0) + 1);
    });
    seenCodes.forEach((count, code) => {
      if (count > 1) warnings.push(`Duplicate hreflang code "${code}" — each language/region pair must appear once.`);
    });
    return warnings;
  }, [rows]);

  const tags = useMemo(() => {
    const lines: string[] = [];
    const seen = new Set<string>();
    rows.forEach((r) => {
      const lang = r.lang.trim().toLowerCase();
      const region = r.region.trim().toUpperCase();
      const url = r.url.trim();
      if (!lang || !url) return;
      const code = region ? `${lang}-${region}` : lang;
      if (seen.has(code)) return;
      seen.add(code);
      lines.push(`<link rel="alternate" hreflang="${code}" href="${url}" />`);
    });
    if (useXDefault) {
      const first = rows.find((r) => r.lang.trim() && r.url.trim());
      const xUrl = xDefaultUrl.trim() || first?.url.trim() || '';
      if (xUrl) {
        lines.push(`<link rel="alternate" hreflang="x-default" href="${xUrl}" />`);
      }
    }
    return lines.join('\n');
  }, [rows, useXDefault, xDefaultUrl]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(tags).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const inputCls = 'w-full px-3.5 py-2 rounded-full text-sm clay-input';

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {rows.map((row, idx) => (
          <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
            <div className="col-span-3 sm:col-span-2">
              <input
                type="text"
                value={row.lang}
                onChange={(e) => update(row.id, { lang: e.target.value })}
                placeholder={idx === 0 ? 'en' : 'lang'}
                aria-label={`Language code for row ${idx + 1}`}
                className={inputCls}
              />
            </div>
            <div className="col-span-3 sm:col-span-2">
              <input
                type="text"
                value={row.region}
                onChange={(e) => update(row.id, { region: e.target.value })}
                placeholder="region"
                aria-label={`Region code for row ${idx + 1}`}
                className={inputCls}
              />
            </div>
            <div className="col-span-6 sm:col-span-7">
              <input
                type="text"
                value={row.url}
                onChange={(e) => update(row.id, { url: e.target.value })}
                placeholder="https://your-site.com/en/page/"
                aria-label={`URL for row ${idx + 1}`}
                className={inputCls}
              />
            </div>
            <button
              type="button"
              onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
              aria-label={`Remove row ${idx + 1}`}
              className="col-span-12 sm:col-span-1 justify-self-end p-2 rounded-full bg-terra-soft text-[#a04120] hover:brightness-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, newRow()])}
          className="px-4 py-2 rounded-full bg-oat text-forest text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add language version
        </button>
      </div>

      <div className="rounded-[1.25rem] bg-oat/55 border border-sage/10 p-4 space-y-2.5">
        <label className="flex items-center gap-2.5 text-xs font-semibold text-forest cursor-pointer">
          <input type="checkbox" checked={useXDefault} onChange={(e) => setUseXDefault(e.target.checked)} />
          Include x-default (fallback for unmatched regions/languages)
        </label>
        {useXDefault && (
          <input
            type="text"
            value={xDefaultUrl}
            onChange={(e) => setXDefaultUrl(e.target.value)}
            placeholder="x-default URL (leave empty to reuse the first version above)"
            className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
          />
        )}
      </div>

      {validation.length > 0 && (
        <div className="space-y-1.5">
          {validation.map((w) => (
            <p key={w} className="rounded-[1rem] bg-terra-soft text-[#a04120] text-[11px] font-semibold px-3.5 py-2 flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              {w}
            </p>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-stone">
            <Globe className="w-3.5 h-3.5" />
            Your hreflang tags (paste inside &lt;head&gt;, on every language page)
          </p>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!tags}
            className="px-4 py-2 rounded-full clay-btn-secondary text-forest text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Tags'}
          </button>
        </div>
        <pre className="rounded-[1.25rem] bg-forest text-cream text-[11px] leading-relaxed p-4 overflow-x-auto max-h-56">
          {tags || 'Add at least one language + URL to generate tags.'}
        </pre>
      </div>

      <p className="text-[11px] text-stone">
        Runs entirely in your browser. For the most robust setup, also mirror these pairs in an XML sitemap — the
        generator output is compatible with both methods.
      </p>
    </div>
  );
}