import { useMemo, useState } from 'react';
import { Check, Copy, Eye, Globe } from 'lucide-react';

function escapeAttr(value: string): string {
  return value.replace(/"/g, '&quot;');
}

export function OgTagsGenerator() {
  const [pageUrl, setPageUrl] = useState('https://your-site.com/page');
  const [siteName, setSiteName] = useState('Your Site Name');
  const [title, setTitle] = useState('Your Page Title Goes Here');
  const [description, setDescription] = useState(
    'A short, compelling description of this page as it should appear when shared on social media or in chats.'
  );
  const [imageUrl, setImageUrl] = useState('https://your-site.com/images/og-card.png');
  const [twitterHandle, setTwitterHandle] = useState('@yourhandle');
  const [imgBroken, setImgBroken] = useState(false);
  const [copied, setCopied] = useState(false);

  const tags = useMemo(() => {
    const lines: string[] = [
      `<meta property="og:type" content="website" />`,
      `<meta property="og:url" content="${escapeAttr(pageUrl)}" />`,
      `<meta property="og:site_name" content="${escapeAttr(siteName)}" />`,
      `<meta property="og:title" content="${escapeAttr(title)}" />`,
      `<meta property="og:description" content="${escapeAttr(description)}" />`,
      `<meta property="og:image" content="${escapeAttr(imageUrl)}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
      `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
      `<meta name="twitter:image" content="${escapeAttr(imageUrl)}" />`,
    ];
    if (twitterHandle.trim()) {
      lines.push(`<meta name="twitter:site" content="${escapeAttr(twitterHandle)}" />`);
    }
    return lines.join('\n');
  }, [pageUrl, siteName, title, description, imageUrl, twitterHandle]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(tags).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const hostname = pageUrl.replace(/^https?:\/\//, '').split('/')[0] || 'your-site.com';

  const inputCls = 'w-full px-4 py-2.5 rounded-full text-sm clay-input';
  const labelCls = 'block text-[11px] font-semibold text-stone mb-1';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Form */}
        <div className="space-y-3">
          <div>
            <label className={labelCls}>Page URL (og:url)</label>
            <input type="text" value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Site name (og:site_name)</label>
            <input type="text" value={siteName} onChange={(e) => setSiteName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-stone">Title (og:title)</label>
              <span className="text-[11px] font-semibold text-stone">{title.length} chars (aim ≤ 60)</span>
            </div>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-stone">Description (og:description)</label>
              <span className="text-[11px] font-semibold text-stone">{description.length} chars (aim ≤ 165)</span>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-[1.25rem] text-sm clay-input resize-none"
            />
          </div>
          <div>
            <label className={labelCls}>Share image URL (og:image, ideal 1200×630)</label>
            <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Twitter / X handle (optional)</label>
            <input
              type="text"
              value={twitterHandle}
              onChange={(e) => setTwitterHandle(e.target.value)}
              placeholder="@yourhandle"
              className={inputCls}
            />
          </div>
        </div>

        {/* Live preview */}
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-stone">
            <Eye className="w-3.5 h-3.5" />
            Live social preview
          </p>
          <div className="rounded-[1.5rem] bg-white border border-sage/12 overflow-hidden shadow-[0_16px_34px_-18px_rgba(27,38,33,0.2)]">
            <div className="h-44 bg-oat relative">
              {imageUrl && !imgBroken ? (
                <img
                  src={imageUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={() => setImgBroken(true)}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-stone gap-2">
                  <Globe className="w-8 h-8 opacity-40" />
                  <span className="text-[11px] font-semibold px-4 text-center">
                    Your og:image preview appears here (1200×630 recommended)
                  </span>
                </div>
              )}
            </div>
            <div className="p-4">
              <p className="text-[11px] text-stone truncate">{hostname}</p>
              <p className="font-display font-bold text-sm text-forest line-clamp-2 mt-0.5">{title || 'Page title'}</p>
              <p className="text-xs text-stone line-clamp-2 mt-1">
                {description || 'Page description appears here when the link is shared.'}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-stone">
            This mock shows roughly how Google, WhatsApp, Facebook, LinkedIn, and X render your link card.
          </p>
        </div>
      </div>

      {/* Output */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone">
            Your meta tags (paste inside &lt;head&gt;)
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded-full clay-btn-secondary text-forest text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Tags'}
          </button>
        </div>
        <pre className="rounded-[1.25rem] bg-forest text-cream text-[11px] leading-relaxed p-4 overflow-x-auto max-h-64">
          {tags}
        </pre>
      </div>

      <p className="text-[11px] text-stone">
        Everything runs locally in your browser. Nothing is uploaded or stored.
      </p>
    </div>
  );
}