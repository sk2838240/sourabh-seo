import { useState } from 'react';
import {
  META_FONT,
  META_PX_LIMIT,
  TITLE_FONT,
  TITLE_PX_LIMIT,
  measureTextPixels,
} from '../../lib/pixelWidth';

function LenPill({ len, min, max, px, pxLimit }: { len: number; min: number; max: number; px: number; pxLimit: number }) {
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
}

export function SerpPreviewer() {
  const [url, setUrl] = useState('www.your-site.com/seo-expert-delhi');
  const [title, setTitle] = useState('Sourabh SEO, SEO Expert in Delhi | Organic Growth & Strategy');
  const [description, setDescription] = useState(
    'Partner with an experienced SEO expert in Delhi for technical SEO, local rankings, and Google update recovery. Calm reporting and durable organic growth.'
  );

  const titleLen = title.trim().length;
  const descLen = description.trim().length;
  const hostname = url.replace(/^https?:\/\//, '').split('/')[0] || 'www.your-site.com';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-semibold text-stone mb-1">URL</label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-semibold text-stone">Page title</label>
            <LenPill len={titleLen} min={40} max={60} px={measureTextPixels(title, TITLE_FONT)} pxLimit={TITLE_PX_LIMIT} />
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-semibold text-stone">Meta description</label>
            <LenPill len={descLen} min={120} max={160} px={measureTextPixels(description, META_FONT)} pxLimit={META_PX_LIMIT} />
          </div>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2.5 rounded-[1.25rem] text-sm clay-input resize-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-[1.5rem] bg-white border border-sage/12 p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone mb-3">Desktop preview</p>
          <div className="max-w-[560px]">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-full bg-sage-mist flex items-center justify-center text-[11px] font-bold text-sage-deep">
                {hostname.charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight">
                <p className="text-[13px] text-[#202124]">{hostname}</p>
                <p className="text-[12px] text-[#4d5156] truncate max-w-[420px]">{url}</p>
              </div>
            </div>
            <p className="text-[18px] text-[#1a0dab] leading-snug line-clamp-1">
              {title || 'Your page title appears here'}
            </p>
            <p className="text-[14px] text-[#4d5156] leading-snug mt-0.5 line-clamp-2">
              {description || 'Your meta description appears here.'}
            </p>
          </div>
        </div>

        <div className="rounded-[1.5rem] bg-white border border-sage/12 p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone mb-3">Mobile preview</p>
          <div className="max-w-[320px]">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 rounded-full bg-sage-mist flex items-center justify-center text-[10px] font-bold text-sage-deep">
                {hostname.charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight">
                <p className="text-[12px] text-[#202124]">{hostname}</p>
                <p className="text-[11px] text-[#4d5156] truncate max-w-[240px]">{url}</p>
              </div>
            </div>
            <p className="text-[16px] text-[#1a0dab] leading-snug line-clamp-2">
              {title || 'Your page title appears here'}
            </p>
            <p className="text-[13px] text-[#4d5156] leading-snug mt-0.5 line-clamp-3">
              {description || 'Your meta description appears here.'}
            </p>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-stone">
        Truncation is an approximation of Google's current pixel-based limits (desktop: about 580 px for titles and
        1160 px for descriptions). Aim for titles under 60 characters and descriptions under 160.
      </p>
    </div>
  );
}