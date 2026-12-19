import { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';

type SchemaKind = 'LocalBusiness' | 'Person' | 'Article' | 'FAQPage';

export function SchemaGenerator() {
  const [kind, setKind] = useState<SchemaKind>('LocalBusiness');
  const [bizName, setBizName] = useState('Sourabh SEO');
  const [bizType, setBizType] = useState('ProfessionalService');
  const [areaServed, setAreaServed] = useState('Delhi NCR');
  const [personName, setPersonName] = useState('Sourabh');
  const [jobTitle, setJobTitle] = useState('Strategic SEO Manager');
  const [articleHeadline, setArticleHeadline] = useState('');
  const [articleAuthor, setArticleAuthor] = useState('Sourabh');
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqs, setFaqs] = useState<{ q: string; a: string }[]>([]);
  const [copied, setCopied] = useState(false);

  const schema = useMemo(() => {
    if (kind === 'LocalBusiness') {
      return {
        '@context': 'https://schema.org',
        '@type': bizType || 'LocalBusiness',
        name: bizName,
        areaServed,
        address: { '@type': 'PostalAddress', addressLocality: 'New Delhi', addressRegion: 'Delhi', addressCountry: 'IN' },
      };
    }
    if (kind === 'Person') {
      return {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: personName,
        jobTitle,
      };
    }
    if (kind === 'Article') {
      return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: articleHeadline || 'Article headline',
        author: { '@type': 'Person', name: articleAuthor },
      };
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
  }, [kind, bizName, bizType, areaServed, personName, jobTitle, articleHeadline, articleAuthor, faqs]);

  const json = JSON.stringify(schema, null, 2);

  const handleCopy = () => {
    navigator.clipboard?.writeText(json).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const inputCls = 'w-full px-4 py-2.5 rounded-full text-sm clay-input';
  const labelCls = 'block text-[11px] font-semibold text-stone mb-1';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['LocalBusiness', 'Person', 'Article', 'FAQPage'] as SchemaKind[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              kind === k ? 'bg-sage text-white shadow-md' : 'bg-oat text-forest hover:bg-sage-mist'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {kind === 'LocalBusiness' && (
          <>
            <div>
              <label className={labelCls}>Business name</label>
              <input type="text" value={bizName} onChange={(e) => setBizName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Business type</label>
              <input type="text" value={bizType} onChange={(e) => setBizType(e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Area served</label>
              <input type="text" value={areaServed} onChange={(e) => setAreaServed(e.target.value)} className={inputCls} />
            </div>
          </>
        )}
        {kind === 'Person' && (
          <>
            <div>
              <label className={labelCls}>Full name</label>
              <input type="text" value={personName} onChange={(e) => setPersonName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Job title</label>
              <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className={inputCls} />
            </div>
          </>
        )}
        {kind === 'Article' && (
          <>
            <div className="sm:col-span-2">
              <label className={labelCls}>Headline</label>
              <input type="text" value={articleHeadline} onChange={(e) => setArticleHeadline(e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Author name</label>
              <input type="text" value={articleAuthor} onChange={(e) => setArticleAuthor(e.target.value)} className={inputCls} />
            </div>
          </>
        )}
        {kind === 'FAQPage' && (
          <div className="sm:col-span-2 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-end">
              <div>
                <label className={labelCls}>Question</label>
                <input type="text" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Answer</label>
                <input type="text" value={faqA} onChange={(e) => setFaqA(e.target.value)} className={inputCls} />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (faqQ.trim() && faqA.trim()) {
                    setFaqs([...faqs, { q: faqQ.trim(), a: faqA.trim() }]);
                    setFaqQ('');
                    setFaqA('');
                  }
                }}
                className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold whitespace-nowrap"
              >
                Add FAQ
              </button>
            </div>
            {faqs.length > 0 && (
              <ul className="space-y-1.5">
                {faqs.map((f, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 text-xs bg-oat/60 rounded-full px-4 py-2">
                    <span className="text-forest truncate">{f.q}</span>
                    <button type="button" onClick={() => setFaqs(faqs.filter((_, j) => j !== i))} className="text-[#a04120] font-semibold shrink-0">
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="rounded-[1.5rem] bg-forest text-cream p-4 relative">
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/10 hover:bg-white/20 text-cream transition-colors"
          aria-label="Copy JSON-LD"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
        <pre className="text-[11px] leading-relaxed overflow-x-auto max-h-64 whitespace-pre-wrap">{json}</pre>
      </div>
      <p className="text-[11px] text-stone">
        Paste this inside a &lt;script type="application/ld+json"&gt; tag in your page head. Generated locally, nothing uploaded.
      </p>
    </div>
  );
}