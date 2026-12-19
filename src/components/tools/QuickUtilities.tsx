import { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  META_FONT,
  META_PX_LIMIT,
  TITLE_FONT,
  TITLE_PX_LIMIT,
  measureTextPixels,
} from '../../lib/pixelWidth';

export function QuickUtilities() {
  const [title, setTitle] = useState('');
  const [meta, setMeta] = useState('');
  const [slugBase, setSlugBase] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const slug = useMemo(
    () =>
      slugBase
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, ''),
    [slugBase]
  );

  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };

  const pill = (len: number, min: number, max: number, px: number, pxLimit: number) => {
    const ok = len >= min && len <= max && px <= pxLimit;
    const tooLong = len > max || px > pxLimit;
    return (
      <span
        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
          ok ? 'bg-sage-mist text-sage-deep' : tooLong ? 'bg-terra-soft text-[#a04120]' : 'bg-oat text-stone'
        }`}
      >
        {len} / {max} chars · {px} / {pxLimit} px {ok ? '✓ Ideal' : tooLong ? 'Too long' : `Aim ${min}+`}
      </span>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="rounded-[1.5rem] bg-oat/55 border border-sage/12 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-bold text-sm text-forest">SEO slug generator</h4>
        </div>
        <input
          type="text"
          value={slugBase}
          onChange={(e) => setSlugBase(e.target.value)}
          placeholder="Type a title or phrase..."
          className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
        />
        <div className="flex items-center gap-2">
          <code className="flex-1 text-xs bg-white border border-sage/12 rounded-full px-4 py-2 text-sage-deep truncate">
            {slug || 'your-url-slug'}
          </code>
          <button
            type="button"
            onClick={() => copy(slug, 'slug')}
            disabled={!slug}
            className="p-2 rounded-full bg-sage-mist text-sage-deep disabled:opacity-50"
            aria-label="Copy slug"
          >
            {copied === 'slug' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-[11px] text-stone">Lowercase, hyphen-separated, no special characters.</p>
      </div>

      <div className="rounded-[1.5rem] bg-oat/55 border border-sage/12 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-bold text-sm text-forest">Title length</h4>
          {pill(title.trim().length, 40, 60, measureTextPixels(title, TITLE_FONT), TITLE_PX_LIMIT)}
        </div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Paste a page title..."
          className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
        />
        <p className="text-[11px] text-stone">
          Google truncates titles around 580 px (about 60 characters) on desktop.
        </p>
      </div>

      <div className="rounded-[1.5rem] bg-oat/55 border border-sage/12 p-5 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-bold text-sm text-forest">Meta description length</h4>
          {pill(meta.trim().length, 120, 160, measureTextPixels(meta, META_FONT), META_PX_LIMIT)}
        </div>
        <textarea
          rows={3}
          value={meta}
          onChange={(e) => setMeta(e.target.value)}
          placeholder="Paste a meta description..."
          className="w-full px-4 py-2.5 rounded-[1.25rem] text-sm clay-input resize-none"
        />
        <p className="text-[11px] text-stone">
          Aim for 120 to 160 characters (under 1160 px) so it displays fully on desktop.
        </p>
      </div>
    </div>
  );
}