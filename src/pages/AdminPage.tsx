import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion, Reorder, useDragControls } from 'framer-motion';
import {
  LayoutDashboard,
  FileText,
  SearchCheck,
  Palette,
  Briefcase,
  MessageSquareQuote,
  PanelTop,
  Type,
  Route,
  ArrowRight,
  Inbox,
  Plus,
  Trash2,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Sparkles,
  Copy,
  Check,
  Monitor,
  Smartphone,
  Eye,
  LogOut,
  Save,
  Rocket,
  GripVertical,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { RichTextEditor } from '../components/RichTextEditor';
import {
  BlogPost,
  ChatbotCopy,
  FaqItem,
  PackageItem,
  ServiceItem,
  SiteCopy,
  TestimonialItem,
} from '../types/site';
import { adminLogout, isAdminAuthenticated } from '../lib/adminAuth';
import { getStoredWeb3FormsKey, storeWeb3FormsKey } from '../lib/formSubmit';
import { livePosts } from '../lib/posts';
import { stripHtml } from '../lib/sanitizeHtml';

const PUBLISH_SECRET_STORAGE = 'sourabh_seo_publish_secret';

type AdminTab =
  | 'overview'
  | 'content'
  | 'services'
  | 'blogs'
  | 'seo'
  | 'social'
  | 'navfooter'
  | 'copy'
  | 'redirects'
  | 'leads';

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'seo', label: 'SEO Studio', icon: SearchCheck },
  { id: 'blogs', label: 'Blogs CRUD', icon: FileText },
  { id: 'content', label: 'Site Content', icon: Palette },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'social', label: 'Reviews & FAQs', icon: MessageSquareQuote },
  { id: 'navfooter', label: 'Nav & Footer', icon: PanelTop },
  { id: 'copy', label: 'Page Copy', icon: Type },
  { id: 'redirects', label: 'Redirects', icon: Route },
  { id: 'leads', label: 'Lead Delivery', icon: Inbox },
];

function CharMeter({ value, min, max }: { value: string; min: number; max: number }) {
  const len = value.trim().length;
  const ok = len >= min && len <= max;
  const tooLong = len > max;
  return (
    <span
      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
        ok
          ? 'bg-sage-mist text-sage-deep'
          : tooLong
          ? 'bg-terra-soft text-[#a04120]'
          : 'bg-oat text-stone'
      }`}
    >
      {len} / {max} chars {ok ? '✓ Ideal' : tooLong ? 'Too long' : `Aim ${min}–${max}`}
    </span>
  );
}

function downloadFile(filename: string, content: string, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function DeleteButton({
  onConfirm,
  label = 'Delete',
  confirmLabel = 'Confirm?',
  small = false,
  withText = true,
}: {
  onConfirm: () => void;
  label?: string;
  confirmLabel?: string;
  small?: boolean;
  withText?: boolean;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 2600);
    return () => clearTimeout(t);
  }, [armed]);

  const handleClick = () => {
    if (!armed) {
      setArmed(true);
      return;
    }
    setArmed(false);
    onConfirm();
  };

  if (!withText) {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={armed ? 'Click again to confirm deletion' : label}
        aria-label={armed ? 'Confirm deletion' : label}
        className={`${small ? 'p-1.5' : 'p-2'} rounded-full transition-all ${
          armed
            ? 'bg-terra text-white ring-2 ring-terra/40'
            : 'bg-terra-soft text-[#a04120] hover:brightness-95'
        }`}
      >
        <Trash2 className={small ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
        armed
          ? 'bg-terra text-white ring-2 ring-terra/40'
          : 'bg-terra-soft text-[#a04120] hover:brightness-95'
      }`}
    >
      <Trash2 className="w-3.5 h-3.5" />
      {armed ? confirmLabel : label}
    </button>
  );
}

function ReorderableItem({
  value,
  children,
}: {
  value: { id: string };
  children: (grip: React.ReactNode) => React.ReactNode;
}) {
  const controls = useDragControls();
  const grip = (
    <button
      type="button"
      onPointerDown={(e) => controls.start(e)}
      className="shrink-0 p-1 rounded-lg text-stone/50 hover:text-forest hover:bg-oat cursor-grab active:cursor-grabbing touch-none transition-colors"
      aria-label="Drag to reorder"
      title="Drag to reorder"
    >
      <GripVertical className="w-4 h-4" />
    </button>
  );
  return (
    <Reorder.Item value={value} dragListener={false} dragControls={controls} as="div" className="relative">
      {children(grip)}
    </Reorder.Item>
  );
}

function ServiceAdminCard({ srv, grip }: { srv: ServiceItem; grip: React.ReactNode }) {
  const { updateService, deleteService } = useSite();
  return (
    <div className="rounded-[2rem] clay-card-static p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        {grip}
        <input
          type="text"
          value={srv.title}
          onChange={(e) => updateService(srv.id, { title: e.target.value })}
          className="flex-1 px-3.5 py-2 rounded-full text-sm font-bold clay-input"
        />
        <DeleteButton withText={false} onConfirm={() => deleteService(srv.id)} />
      </div>
      <RichTextEditor
        compact
        minHeight={82}
        value={srv.shortDesc}
        onChange={(html) => updateService(srv.id, { shortDesc: html })}
        placeholder="Describe this service..."
      />
    </div>
  );
}

function PackageAdminCard({ pkg, grip }: { pkg: PackageItem; grip: React.ReactNode }) {
  const { updatePackage } = useSite();
  return (
    <div className="rounded-[2rem] clay-card-static p-5 space-y-3">
      <div className="flex items-center gap-2">
        {grip}
        <input
          type="text"
          value={pkg.name}
          onChange={(e) => updatePackage(pkg.id, { name: e.target.value })}
          className="flex-1 px-3.5 py-2 rounded-full text-sm font-bold clay-input"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={pkg.price}
          onChange={(e) => updatePackage(pkg.id, { price: e.target.value })}
          className="px-3 py-2 rounded-full text-xs clay-input"
        />
        <input
          type="text"
          value={pkg.cadence}
          onChange={(e) => updatePackage(pkg.id, { cadence: e.target.value })}
          className="px-3 py-2 rounded-full text-xs clay-input"
        />
      </div>
      <RichTextEditor
        compact
        minHeight={80}
        value={pkg.tagline}
        onChange={(html) => updatePackage(pkg.id, { tagline: html })}
        placeholder="Package tagline..."
      />
    </div>
  );
}

function TestimonialAdminCard({ item, grip }: { item: TestimonialItem; grip: React.ReactNode }) {
  const { updateTestimonial, deleteTestimonial } = useSite();
  return (
    <div className="rounded-[2rem] clay-card-static p-5 space-y-2.5">
      <div className="flex items-center gap-2">
        {grip}
        <input
          type="text"
          value={item.name}
          onChange={(e) => updateTestimonial(item.id, { name: e.target.value })}
          className="flex-1 px-3 py-1.5 rounded-full text-xs font-bold clay-input"
        />
        <input
          type="text"
          value={item.metric}
          onChange={(e) => updateTestimonial(item.id, { metric: e.target.value })}
          className="w-32 px-3 py-1.5 rounded-full text-xs clay-input"
        />
        <DeleteButton withText={false} small onConfirm={() => deleteTestimonial(item.id)} />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={item.role || ''}
          onChange={(e) => updateTestimonial(item.id, { role: e.target.value })}
          placeholder="Role (e.g. SEO Executive)"
          className="flex-1 px-3 py-1.5 rounded-full text-xs clay-input"
        />
        <input
          type="text"
          value={item.company || ''}
          onChange={(e) => updateTestimonial(item.id, { company: e.target.value })}
          placeholder="Company / relationship"
          className="flex-1 px-3 py-1.5 rounded-full text-xs clay-input"
        />
      </div>
      <RichTextEditor
        compact
        minHeight={82}
        value={item.quote}
        onChange={(html) => updateTestimonial(item.id, { quote: html })}
        placeholder="Recommendation quote..."
      />
    </div>
  );
}

function FaqAdminCard({ faq, grip }: { faq: FaqItem; grip: React.ReactNode }) {
  const { updateFaq, deleteFaq } = useSite();
  return (
    <div className="rounded-[2rem] clay-card-static p-5 space-y-2.5">
      <div className="flex items-center gap-2">
        {grip}
        <input
          type="text"
          value={faq.question}
          onChange={(e) => updateFaq(faq.id, { question: e.target.value })}
          className="flex-1 px-3 py-1.5 rounded-full text-xs font-bold clay-input"
        />
        <DeleteButton withText={false} small onConfirm={() => deleteFaq(faq.id)} />
      </div>
      <RichTextEditor
        compact
        minHeight={95}
        value={faq.answer}
        onChange={(html) => updateFaq(faq.id, { answer: html })}
        placeholder="FAQ answer..."
      />
    </div>
  );
}

function ImageUploadField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const isUploaded = value.startsWith('data:');

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setNotice('Please choose an image file.');
      return;
    }
    setUploading(true);
    setNotice(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        try {
          const maxDim = 1400;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unsupported');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl =
            file.type === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.82);
          if (dataUrl.length > 3_500_000) {
            setNotice('Still very large after compression. Try a smaller image.');
          } else {
            onChange(dataUrl);
            setNotice(file.type === 'image/png' ? 'PNG uploaded (transparency kept).' : 'Image compressed and saved.');
          }
        } catch {
          setNotice('Could not process this image.');
        } finally {
          setUploading(false);
        }
      };
      img.onerror = () => {
        setNotice('Could not load this image.');
        setUploading(false);
      };
      img.src = reader.result as string;
    };
    reader.onerror = () => {
      setNotice('Could not read this file.');
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label className="block text-[11px] font-semibold text-stone mb-1">{label}</label>
      <div className="flex items-center gap-2">
        {value ? (
          <img
            src={value}
            alt=""
            className="w-11 h-11 rounded-xl object-cover border border-sage/15 bg-oat shrink-0"
          />
        ) : (
          <div className="w-11 h-11 rounded-xl bg-oat border border-sage/15 shrink-0 flex items-center justify-center text-stone">
            <ImageIcon className="w-4 h-4" />
          </div>
        )}
        <input
          type="text"
          value={isUploaded ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={isUploaded ? 'Uploaded image active (paste a path to replace)' : placeholder}
          className="flex-1 px-4 py-2.5 rounded-full text-sm clay-input"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2.5 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          {uploading ? 'Processing...' : 'Upload'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
      </div>
      {notice && <p className="text-[11px] text-stone mt-1">{notice}</p>}
      <p className="text-[10px] text-stone/75 mt-1">
        Uploads are compressed and stored in this browser. For site-wide images, also add the file to /public/images
        and paste its path.
      </p>
    </div>
  );
}

interface SeoAuditCheck {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

function auditBlogPost(post: BlogPost, baseUrl: string): { score: number; checks: SeoAuditCheck[] } {
  const kw = post.focusKeyword.trim().toLowerCase();
  const bodyText = stripHtml(
    post.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`).join(' ')
  ).toLowerCase();
  const bodyHtml = post.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`).join(' ');
  const checks: SeoAuditCheck[] = [];
  const add = (id: string, label: string, status: SeoAuditCheck['status'], detail: string) =>
    checks.push({ id, label, status, detail });

  const titleLen = post.seoTitle.trim().length;
  add(
    'seo-title-len',
    'SEO title length',
    titleLen >= 40 && titleLen <= 70 ? 'pass' : titleLen > 0 ? 'warn' : 'fail',
    `${titleLen} chars (aim 40–70)`
  );
  const metaLen = post.metaDescription.trim().length;
  add(
    'meta-len',
    'Meta description length',
    metaLen >= 120 && metaLen <= 165 ? 'pass' : metaLen > 0 ? 'warn' : 'fail',
    `${metaLen} chars (aim 120–165)`
  );
  add(
    'kw-title',
    'Focus keyword in SEO title',
    kw && post.seoTitle.toLowerCase().includes(kw) ? 'pass' : 'fail',
    kw
      ? post.seoTitle.toLowerCase().includes(kw)
        ? `"${post.focusKeyword}" found`
        : `"${post.focusKeyword}" missing from title`
      : 'No focus keyword set'
  );
  add(
    'kw-meta',
    'Focus keyword in meta description',
    kw && post.metaDescription.toLowerCase().includes(kw) ? 'pass' : 'warn',
    kw
      ? post.metaDescription.toLowerCase().includes(kw)
        ? 'found'
        : 'not found (nice to have)'
      : 'No focus keyword set'
  );
  add(
    'kw-h1',
    'Focus keyword in article H1',
    kw && post.title.toLowerCase().includes(kw) ? 'pass' : 'warn',
    kw ? (post.title.toLowerCase().includes(kw) ? 'found' : 'not found in H1') : 'No focus keyword set'
  );
  const slugKw = kw.replace(/\s+/g, '-');
  add(
    'kw-slug',
    'Focus keyword in URL slug',
    slugKw && post.slug.toLowerCase().includes(slugKw) ? 'pass' : 'warn',
    slugKw
      ? post.slug.toLowerCase().includes(slugKw)
        ? 'found'
        : 'slug does not contain the keyword'
      : 'No focus keyword set'
  );
  add(
    'kw-body',
    'Focus keyword in body content',
    kw && bodyText.includes(kw) ? 'pass' : 'warn',
    kw
      ? bodyText.includes(kw)
        ? 'found'
        : 'keyword never appears in the article body'
      : 'No focus keyword set'
  );
  add(
    'excerpt',
    'Excerpt written',
    post.excerpt.trim().length > 20 ? 'pass' : 'warn',
    post.excerpt.trim().length > 20 ? 'Excerpt present' : 'Excerpt is empty or too short'
  );
  add(
    'alt',
    'Image alt text',
    post.imageAlt.trim().length >= 3 ? 'pass' : 'fail',
    post.imageAlt.trim().length >= 3 ? 'Alt text present' : 'Alt text missing'
  );
  add(
    'sections',
    'At least 2 content sections',
    post.sections.length >= 2 ? 'pass' : 'warn',
    `${post.sections.length} section${post.sections.length === 1 ? '' : 's'}`
  );
  add(
    'sources',
    'At least 1 source link',
    post.sources.length >= 1 ? 'pass' : 'warn',
    `${post.sources.length} source${post.sources.length === 1 ? '' : 's'}`
  );
  const internalLinks = (bodyHtml.match(/href="\/(?:blogs)?/g) || []).length;
  add(
    'internal-links',
    'Internal links in body',
    internalLinks >= 1 ? 'pass' : 'warn',
    internalLinks >= 1 ? `${internalLinks} internal link(s)` : 'No internal links found in the article'
  );
  const expectedCanonical = `${baseUrl.replace(/\/$/, '')}/blogs/${post.slug}`;
  const customCanonical = post.canonicalUrl.trim();
  const malformedCanonical = customCanonical !== '' && !/^https?:\/\//i.test(customCanonical);
  add(
    'canonical',
    'Canonical URL',
    malformedCanonical ? 'warn' : 'pass',
    !customCanonical
      ? `Automatic: ${expectedCanonical}`
      : malformedCanonical
      ? 'Override must be a full URL starting with https://'
      : customCanonical === expectedCanonical
      ? 'In sync with the automatic canonical'
      : `Custom override: ${customCanonical}`
  );

  const score = Math.round(
    (checks.reduce((sum, c) => sum + (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0) /
      checks.length) *
      100
  );
  return { score, checks };
}

function CopyField({
  label,
  value,
  onChange,
  textarea = false,
  rows = 2,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
  rows?: number;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-stone mb-1">{label}</label>
      {textarea ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-3 rounded-[1.25rem] text-sm clay-input resize-none"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
        />
      )}
      {hint && <p className="text-[11px] text-stone mt-1">{hint}</p>}
    </div>
  );
}

function StringListEditor({
  label,
  values,
  onChange,
  hint,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-stone mb-1">{label}</label>
      {hint && <p className="text-[11px] text-stone mb-2">{hint}</p>}
      <div className="space-y-2">
        {values.map((val, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              value={val}
              onChange={(e) => {
                const next = [...values];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="flex-1 px-4 py-2 rounded-full text-sm clay-input"
            />
            <button
              type="button"
              onClick={() => onChange(values.filter((_, i) => i !== idx))}
              aria-label={`Remove ${val || 'item'}`}
              className="p-2 rounded-full bg-terra-soft text-[#a04120] hover:brightness-95 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...values, 'New item'])}
          className="px-4 py-2 rounded-full bg-oat text-forest text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
    </div>
  );
}

export function AdminPage() {
  if (!isAdminAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }
  return <AdminPanel />;
}

function AdminPanel() {
  const {
    data,
    updateSiteData,
    addBlog,
    updateBlog,
    deleteBlog,
    addService,
    addTestimonial,
    addFaq,
    seoHealth,
    resetScrollPopupSession,
    showToast,
  } = useSite();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [editingBlogId, setEditingBlogId] = useState<string | null>(data.blogs[0]?.id ?? null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [web3Key, setWeb3Key] = useState(getStoredWeb3FormsKey);
  const [web3Status, setWeb3Status] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const navigate = useNavigate();

  const selectedBlog = useMemo(
    () => data.blogs.find((b) => b.id === editingBlogId) ?? data.blogs[0] ?? null,
    [data.blogs, editingBlogId]
  );

  const blogAudit = useMemo(
    () => (selectedBlog ? auditBlogPost(selectedBlog, data.seo.baseUrl) : null),
    [selectedBlog, data.seo.baseUrl]
  );

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const robotsTxt = useMemo(() => {
    const base = data.seo.baseUrl.replace(/\/$/, '');
    return `User-agent: *\n${data.seo.robotsIndex ? 'Allow: /' : 'Disallow: /'}\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`;
  }, [data.seo.baseUrl, data.seo.robotsIndex]);

  const sitemapXml = useMemo(() => {
    const base = data.seo.baseUrl.replace(/\/$/, '');
    const today = new Date().toISOString().slice(0, 10);
    const staticUrls = [
      '/',
      '/blogs',
      '/contact',
      '/hire-me',
      '/tools',
      '/tool/bulk-url-opener',
      '/tool/og-tags-generator',
      '/tool/keyword-cannibalization-checker',
      '/tool/hreflang-tag-generator',
      '/tool/free-seo-audit-tool',
    ];
    const blogUrls = livePosts(data.blogs).map((b) => ({
      loc: `${base}/blogs/${b.slug}`,
      lastmod: b.updatedDate || b.date || today,
      priority: b.featured ? '0.9' : '0.8',
    }));
    const allEntries = [
      ...staticUrls.map((u) => ({
        loc: `${base}${u}`,
        lastmod: today,
        priority: u === '/' ? '1.0' : '0.85',
      })),
      ...blogUrls,
    ];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allEntries
      .map(
        (e) =>
          `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <priority>${e.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;
  }, [data.seo.baseUrl, data.blogs]);

  const schemaJsonPreview = useMemo(() => {
    const base = data.seo.baseUrl.replace(/\/$/, '');
    return JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': data.seo.schemaBusinessType,
        name: data.seo.siteName,
        url: base,
        description: data.seo.defaultMetaDescription,
        sameAs: [data.contact.linkedinUrl],
        areaServed: data.seo.schemaAreaServed,
        address: {
          '@type': 'PostalAddress',
          addressLocality: data.seo.schemaLocality,
          addressRegion: data.seo.schemaRegion,
          addressCountry: data.seo.schemaCountry,
        },
      },
      null,
      2
    );
  }, [data.seo, data.contact.linkedinUrl]);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    showToast(`Copied ${key} to clipboard!`);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleCreateBlog = () => {
    const today = new Date().toISOString().slice(0, 10);
    const slug = `new-seo-post-${Date.now().toString().slice(-4)}`;
    const newPost: Omit<BlogPost, 'id'> = {
      slug,
      title: 'New SEO Insight Article (Edit Title)',
      seoTitle: 'New SEO Insight | Sourabh SEO, SEO Expert in Delhi',
      metaDescription:
        'Write a compelling 120–160 character meta description targeting your focus keyword to maximize click-through rate from Google Search results.',
      focusKeyword: 'SEO Expert in Delhi',
      metaKeywords: '',
      canonicalUrl: '',
      category: 'Google Updates',
      date: today,
      updatedDate: today,
      readTime: '5 min read',
      author: data.seo.siteName,
      featured: false,
      status: 'draft',
      image: '/images/blog-core-update.jpg',
      imageAlt: 'Descriptive alt text for your blog featured image',
      excerpt: 'Summarize the core insight of this article in 1–2 calm, inviting sentences.',
      sections: [
        {
          heading: 'Key Takeaway',
          paragraphs: [
            'Edit this paragraph inside the Blogs CRUD tab to write your article content, add industry analysis, and share practical SEO tips.',
          ],
          bullets: ['Actionable point one', 'Actionable point two'],
        },
      ],
      sources: [{ label: 'Google Search Central Updates', url: 'https://developers.google.com/search/updates' }],
      tags: ['SEO', 'Delhi SEO', '2026'],
    };
    const newId = addBlog(newPost);
    setEditingBlogId(newId);
  };

  const handleCreateService = () => {
    const srv: Omit<ServiceItem, 'id'> = {
      title: 'New SEO Service',
      shortDesc: 'Describe how this service helps businesses grow calmly and sustainably.',
      icon: 'search',
      highlights: ['Key deliverable 1', 'Key deliverable 2', 'Clear reporting'],
    };
    addService(srv);
  };

  const handleSaveWeb3Key = () => {
    storeWeb3FormsKey(web3Key);
    setWeb3Status(
      web3Key.trim()
        ? 'Web3Forms key saved. New leads will be delivered through Web3Forms first.'
        : 'Web3Forms key cleared.'
    );
  };

  const [seoSaved, setSeoSaved] = useState(false);

  const [publishSecret, setPublishSecret] = useState(() => {
    try {
      return localStorage.getItem(PUBLISH_SECRET_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  const handlePublish = async () => {
    setPublishing(true);
    setPublishStatus(null);
    setPublishError(null);
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-publish-secret': publishSecret.trim(),
        },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json && json.ok) {
        try {
          localStorage.setItem(PUBLISH_SECRET_STORAGE, publishSecret.trim());
        } catch {
          // ignore storage errors
        }
        setPublishStatus(json.message || 'Published! Vercel is redeploying the live site now.');
        showToast('Site data published to the live site.');
      } else if (!json) {
        setPublishError(
          'Publish endpoint not available here. Open the deployed site (Vercel) and publish from there.'
        );
      } else {
        setPublishError(json.message || 'Publish failed. Check the secret and try again.');
      }
    } catch {
      setPublishError(
        'Could not reach the publish endpoint. This button works on the deployed site (Vercel).'
      );
    } finally {
      setPublishing(false);
    }
  };

  const vercelRedirectsJson = useMemo(() => {
    const items = data.redirects
      .filter((r) => r.from.trim() && r.to.trim())
      .map((r) => ({
        source: r.from.trim(),
        destination: r.to.trim(),
        permanent: r.permanent,
      }));
    return JSON.stringify({ redirects: items }, null, 2);
  }, [data.redirects]);

  const handleCopyVercelRedirects = () => {
    navigator.clipboard?.writeText(vercelRedirectsJson).catch(() => {});
    showToast('vercel.json redirects block copied to clipboard.');
  };

  const handleSaveSeo = () => {
    // SEO fields already persist on every keystroke; this forces a fresh write
    // and gives an explicit confirmation.
    updateSiteData((p) => ({ ...p, seo: { ...p.seo } }));
    showToast('SEO settings saved to this browser.');
    setSeoSaved(true);
    window.setTimeout(() => setSeoSaved(false), 2000);
  };

  const copySet = (patch: Partial<SiteCopy>) =>
    updateSiteData((p) => ({ ...p, copy: { ...p.copy, ...patch } }));

  const chatbotSet = (patch: Partial<ChatbotCopy>) =>
    updateSiteData((p) => ({ ...p, copy: { ...p.copy, chatbot: { ...p.copy.chatbot, ...patch } } }));

  const cb = data.copy.chatbot;

  return (
    <div className="pt-28 sm:pt-32 pb-24 px-4 sm:px-6 min-h-screen">
      <SeoHead title="Admin & SEO Optimization Studio" canonicalPath="/admin" noIndex />

      <div className="max-w-7xl mx-auto">
        {/* Top Header Banner */}
        <div className="rounded-[2.5rem] clay-card-static p-6 sm:p-8 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sage-mist text-sage-deep text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Live CMS + Comprehensive SEO Studio
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest leading-tight">
              Sourabh SEO Admin Panel
            </h1>
            <p className="text-sm text-stone mt-1.5 max-w-2xl">
              Every edit, addition, deletion, and SEO tweak saves automatically to your browser and updates the live website immediately. Lead delivery settings live in the Lead Delivery tab.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-[1.5rem] bg-sage-mist px-5 py-3 flex items-center gap-3 border border-sage/15">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center font-display font-extrabold text-lg text-sage shadow-sm">
                {seoHealth.score}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-forest">SEO Health</p>
                <p className="text-[11px] text-stone">
                  {seoHealth.score >= 85 ? 'Strong Foundation' : 'Ready to Optimize'}
                </p>
              </div>
            </div>
            <Link
              to="/"
              className="px-5 py-3 rounded-full clay-btn-secondary text-xs font-semibold text-forest inline-flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              Preview Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden px-5 py-3 rounded-full bg-terra-soft text-[#a04120] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start">
          {/* WordPress-style vertical sidebar */}
          <aside className="lg:sticky lg:top-24 rounded-[2rem] clay-card-static p-3">
            <p className="hidden lg:block px-3 pt-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-stone">
              Admin Menu
            </p>
            <nav
              className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible"
              aria-label="Admin sections"
            >
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative shrink-0 w-auto lg:w-full px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-colors ${
                      active ? 'text-white' : 'text-forest/80 hover:text-forest'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-sage shadow-md"
                      />
                    )}
                    <Icon className="w-4 h-4 relative z-10" />
                    <span className="relative z-10 whitespace-nowrap">{t.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="hidden lg:block border-t border-sage/10 mt-3 pt-3 space-y-1 px-1">
              <Link
                to="/"
                className="w-full px-4 py-2.5 rounded-full text-xs font-semibold text-forest hover:bg-sage-mist flex items-center gap-2 transition-colors"
              >
                <Eye className="w-4 h-4" />
                Preview Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-2.5 rounded-full text-xs font-semibold text-[#a04120] hover:bg-terra-soft flex items-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </aside>

          {/* Tab panels */}
          <div className="min-w-0">
        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Published Blogs', value: livePosts(data.blogs).length },
                  { label: 'Services Listed', value: data.services.length },
                  { label: 'FAQs (Schema)', value: data.faqs.length },
                  { label: 'Testimonials', value: data.testimonials.length },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-[1.75rem] clay-card-static p-5 text-center">
                    <p className="font-display font-extrabold text-3xl text-sage">{stat.value}</p>
                    <p className="text-xs text-stone mt-1 font-medium">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* SEO Checklist */}
              <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display font-bold text-xl text-forest">Live SEO Health Checklist</h2>
                  <button
                    type="button"
                    onClick={() => setTab('seo')}
                    className="text-xs font-semibold text-sage hover:underline"
                  >
                    Open SEO Studio →
                  </button>
                </div>
                <div className="space-y-3">
                  {seoHealth.checks.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-[1.4rem] bg-oat/55 px-4 py-3.5 flex items-start gap-3 border border-sage/8"
                    >
                      {c.status === 'pass' ? (
                        <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" />
                      ) : c.status === 'warn' ? (
                        <AlertTriangle className="w-5 h-5 text-terra shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-bold text-forest">{c.label}</p>
                        <p className="text-xs text-stone mt-0.5">{c.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Publish / Export */}
              <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-3">
                <h2 className="font-display font-bold text-xl text-forest">Publish Your Edits</h2>
                <p className="text-sm text-stone leading-relaxed">
                  Admin edits save to this browser only. To publish them for all visitors and search engines, export
                  the site data below and give the file to your developer, who will bake it into the site code and
                  redeploy.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile(
                        `sourabh-seo-site-data-${new Date().toISOString().slice(0, 10)}.json`,
                        JSON.stringify(data, null, 2),
                        'application/json'
                      )
                    }
                    className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Site Data (JSON)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy('site-data-json', JSON.stringify(data, null, 2))}
                    className="px-5 py-2.5 rounded-full clay-btn-secondary text-forest text-xs font-semibold inline-flex items-center gap-2"
                  >
                    {copiedKey === 'site-data-json' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === 'site-data-json' ? 'Copied' : 'Copy JSON'}
                  </button>
                </div>
                <div className="pt-3 border-t border-sage/10 space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="password"
                      value={publishSecret}
                      onChange={(e) => setPublishSecret(e.target.value)}
                      placeholder="Publish secret (set as PUBLISH_SECRET in Vercel)"
                      autoComplete="off"
                      className="flex-1 px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={publishing || !publishSecret.trim()}
                      className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50 shrink-0"
                    >
                      <Rocket className="w-3.5 h-3.5" />
                      {publishing ? 'Publishing...' : 'Publish to Live Site'}
                    </button>
                  </div>
                  {publishStatus && (
                    <p className="text-xs font-semibold text-sage-deep bg-sage-mist rounded-[1.25rem] px-4 py-3">
                      {publishStatus}
                    </p>
                  )}
                  {publishError && (
                    <p className="text-xs font-semibold text-[#a04120] bg-terra-soft rounded-[1.25rem] px-4 py-3">
                      {publishError}
                    </p>
                  )}
                  <p className="text-[11px] text-stone">
                    Publishing commits your current data to GitHub; Vercel then redeploys the live site so every
                    visitor sees the changes (about 1-2 minutes).
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-[2.25rem] bg-sage-mist p-6 border border-sage/15 space-y-4">
                <h2 className="font-display font-bold text-lg text-forest">Quick Actions</h2>
                <button
                  type="button"
                  onClick={() => {
                    handleCreateBlog();
                    setTab('blogs');
                  }}
                  className="w-full py-3 rounded-full clay-btn-primary text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create New Blog Post
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('sitemap.xml', sitemapXml, 'application/xml')}
                  className="w-full py-3 rounded-full clay-btn-secondary text-forest text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download sitemap.xml
                </button>
                <button
                  type="button"
                  onClick={resetScrollPopupSession}
                  className="w-full py-3 rounded-full bg-white text-terra border border-terra/25 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-terra-soft transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Scroll Popup Session
                </button>
              </div>

              <div className="rounded-[2.25rem] clay-card-static p-6 space-y-3 text-xs text-stone">
                <h3 className="font-display font-bold text-sm text-forest">
                  Image Size Guide
                </h3>
                <p>
                  <strong className="text-forest">Hero Portrait:</strong> Background-free PNG, 4:5 portrait (public/images/hero-section.png). Currently 800×1000.
                </p>
                <p>
                  <strong className="text-forest">About Photo:</strong> 4:3 photo (public/images/aboutimg.jpg). Currently 1200×900; also used as the blog author avatar.
                </p>
                <p>
                  <strong className="text-forest">Blog Banners:</strong> Color 16:10 JPG (public/images/blog-*.jpg). Swap paths directly in Site Content or Blogs CRUD.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: GLOBAL SEO STUDIO */}
        {tab === 'seo' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display font-bold text-xl text-forest">Global Meta & Positioning</h2>
                    <p className="text-[11px] text-stone mt-1 max-w-md">
                      Every field auto-saves to this browser as you type. The deployed website reads its values from
                      the site code, so send final values to your developer to publish them for all visitors.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveSeo}
                    className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-2 shrink-0"
                  >
                    {seoSaved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    {seoSaved ? 'Saved!' : 'Save SEO Settings'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">Site Name</label>
                    <input
                      type="text"
                      value={data.seo.siteName}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, seo: { ...p.seo, siteName: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">
                      Title Template (%s = page)
                    </label>
                    <input
                      type="text"
                      value={data.seo.titleTemplate}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, seo: { ...p.seo, titleTemplate: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-forest">Default Home SEO Title</label>
                    <CharMeter value={data.seo.defaultTitle} min={40} max={65} />
                  </div>
                  <input
                    type="text"
                    value={data.seo.defaultTitle}
                    onChange={(e) =>
                      updateSiteData((p) => ({ ...p, seo: { ...p.seo, defaultTitle: e.target.value } }))
                    }
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-forest">Default Meta Description</label>
                    <CharMeter value={data.seo.defaultMetaDescription} min={120} max={165} />
                  </div>
                  <textarea
                    rows={3}
                    value={data.seo.defaultMetaDescription}
                    onChange={(e) =>
                      updateSiteData((p) => ({
                        ...p,
                        seo: { ...p.seo, defaultMetaDescription: e.target.value },
                      }))
                    }
                    className="w-full px-4 py-3 rounded-[1.25rem] text-sm clay-input resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1.5">
                    Meta Keywords (comma separated)
                  </label>
                  <input
                    type="text"
                    value={data.seo.metaKeywords}
                    onChange={(e) =>
                      updateSiteData((p) => ({ ...p, seo: { ...p.seo, metaKeywords: e.target.value } }))
                    }
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                  <p className="text-[11px] text-stone mt-1">
                    Fallback for pages without their own keywords (every site page now has unique ones). Values are
                    lowercased automatically.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">
                      Canonical Base URL
                    </label>
                    <input
                      type="text"
                      value={data.seo.baseUrl}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, seo: { ...p.seo, baseUrl: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                    <p className="text-[11px] text-stone mt-1.5 break-all">
                      Drives canonical, Open Graph, sitemap & schema URLs. Preview:{' '}
                      <span className="font-mono font-semibold text-sage-deep">
                        {data.seo.baseUrl.replace(/\/$/, '')}/
                      </span>
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">
                      Open Graph Image Path
                    </label>
                    <input
                      type="text"
                      value={data.seo.ogImage}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, seo: { ...p.seo, ogImage: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">
                      Google Search Console Verification Token
                    </label>
                    <input
                      type="text"
                      value={data.seo.googleVerification}
                      onChange={(e) =>
                        updateSiteData((p) => ({
                          ...p,
                          seo: { ...p.seo, googleVerification: e.target.value },
                        }))
                      }
                      placeholder="Paste meta content value"
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">
                      GA4 Measurement ID (Analytics)
                    </label>
                    <input
                      type="text"
                      value={data.seo.ga4MeasurementId}
                      onChange={(e) =>
                        updateSiteData((p) => ({
                          ...p,
                          seo: { ...p.seo, ga4MeasurementId: e.target.value },
                        }))
                      }
                      placeholder="G-XXXXXXXXXX"
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                    <p className="text-[11px] text-stone mt-1.5">
                      Find it in GA4 → Admin → Data display → Data Sources. The tracking tag ships on every page once
                      you save and Publish.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-forest mb-1.5">
                      Bing Webmaster Verification Token
                    </label>
                    <input
                      type="text"
                      value={data.seo.bingVerification}
                      onChange={(e) =>
                        updateSiteData((p) => ({
                          ...p,
                          seo: { ...p.seo, bingVerification: e.target.value },
                        }))
                      }
                      placeholder="Paste meta content value"
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                </div>

                {/* Robots & Schema Toggles */}
                <div className="pt-4 border-t border-sage/10 space-y-4">
                  <h3 className="font-display font-bold text-sm text-forest">
                    Crawling, Robots & Local Delhi Schema
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-oat text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={data.seo.robotsIndex}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            seo: { ...p.seo, robotsIndex: e.target.checked },
                          }))
                        }
                      />
                      Allow Indexing (index)
                    </label>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-oat text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={data.seo.robotsFollow}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            seo: { ...p.seo, robotsFollow: e.target.checked },
                          }))
                        }
                      />
                      Follow Links (follow)
                    </label>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sage-mist text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={data.seo.schemaEnabled}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            seo: { ...p.seo, schemaEnabled: e.target.checked },
                          }))
                        }
                      />
                      Inject JSON-LD Schema
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone mb-1">Schema Type</label>
                      <select
                        value={data.seo.schemaBusinessType}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            seo: {
                              ...p.seo,
                              schemaBusinessType: e.target.value as
                                | 'Person'
                                | 'ProfessionalService'
                                | 'LocalBusiness',
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-full text-xs clay-input"
                      >
                        <option value="ProfessionalService">ProfessionalService</option>
                        <option value="LocalBusiness">LocalBusiness</option>
                        <option value="Person">Person</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone mb-1">Locality</label>
                      <input
                        type="text"
                        value={data.seo.schemaLocality}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            seo: { ...p.seo, schemaLocality: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-full text-xs clay-input"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone mb-1">Area Served</label>
                      <input
                        type="text"
                        value={data.seo.schemaAreaServed}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            seo: { ...p.seo, schemaAreaServed: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-full text-xs clay-input"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live SERP Preview + Generated Files */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-[2.25rem] clay-card-static p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-sm text-forest">Live Google SERP Preview</h3>
                  <div className="flex gap-1 bg-oat rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => setSerpDevice('desktop')}
                      className={`p-1.5 rounded-full ${
                        serpDevice === 'desktop' ? 'bg-white shadow-sm text-sage' : 'text-stone'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSerpDevice('mobile')}
                      className={`p-1.5 rounded-full ${
                        serpDevice === 'mobile' ? 'bg-white shadow-sm text-sage' : 'text-stone'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-[1.5rem] bg-white border border-sage/12 p-4 ${
                    serpDevice === 'mobile' ? 'max-w-[330px] mx-auto' : ''
                  }`}
                >
                  <p className="text-[11px] text-[#202124] truncate mb-0.5">{data.seo.siteName}</p>
                  <p className="text-[11px] text-[#4d5156] truncate mb-1">{data.seo.baseUrl}</p>
                  <p className="text-[17px] leading-snug text-[#1a0dab] font-medium mb-1">
                    {data.seo.defaultTitle}
                  </p>
                  <p className="text-[13px] text-[#4d5156] leading-relaxed line-clamp-2">
                    {data.seo.defaultMetaDescription}
                  </p>
                </div>
              </div>

              {/* robots.txt */}
              <div className="rounded-[2rem] clay-card-static p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-forest">robots.txt Generator</h3>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy('robots.txt', robotsTxt)}
                      className="px-3 py-1 rounded-full bg-oat text-[11px] font-semibold text-forest inline-flex items-center gap-1"
                    >
                      {copiedKey === 'robots.txt' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadFile('robots.txt', robotsTxt)}
                      className="px-3 py-1 rounded-full bg-sage-mist text-[11px] font-semibold text-sage-deep"
                    >
                      Download
                    </button>
                  </div>
                </div>
                <pre className="rounded-[1.25rem] bg-forest text-cream/90 p-3.5 text-[11px] overflow-x-auto leading-relaxed">
                  {robotsTxt}
                </pre>
              </div>

              {/* sitemap.xml */}
              <div className="rounded-[2rem] clay-card-static p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-forest">
                    Dynamic sitemap.xml ({livePosts(data.blogs).length + 10} URLs)
                  </h3>
                  <button
                    type="button"
                    onClick={() => downloadFile('sitemap.xml', sitemapXml, 'application/xml')}
                    className="px-3 py-1 rounded-full bg-sage-mist text-[11px] font-semibold text-sage-deep inline-flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </button>
                </div>
                <pre className="rounded-[1.25rem] bg-forest text-cream/90 p-3.5 text-[10px] overflow-x-auto max-h-40 leading-relaxed">
                  {sitemapXml}
                </pre>
              </div>

              {/* JSON-LD */}
              <div className="rounded-[2rem] clay-card-static p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-sm text-forest">Live JSON-LD Preview</h3>
                  <button
                    type="button"
                    onClick={() => handleCopy('JSON-LD', schemaJsonPreview)}
                    className="px-3 py-1 rounded-full bg-oat text-[11px] font-semibold text-forest inline-flex items-center gap-1"
                  >
                    {copiedKey === 'JSON-LD' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    Copy
                  </button>
                </div>
                <pre className="rounded-[1.25rem] bg-forest text-cream/90 p-3.5 text-[10px] overflow-x-auto max-h-44 leading-relaxed">
                  {schemaJsonPreview}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BLOGS CRUD + PER-POST SEO */}
        {tab === 'blogs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* List */}
            <div className="lg:col-span-4 space-y-3">
              <button
                type="button"
                onClick={handleCreateBlog}
                className="w-full py-3 rounded-full clay-btn-primary text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add New Blog Post
              </button>

              {data.blogs.map((b) => {
                const active = selectedBlog?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setEditingBlogId(b.id)}
                    className={`w-full text-left rounded-[1.75rem] p-4 transition-all border ${
                      active
                        ? 'bg-sage text-white border-sage shadow-md'
                        : 'bg-white text-forest border-sage/10 hover:border-sage/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            active ? 'bg-white/20 text-white' : 'bg-sage-mist text-sage-deep'
                          }`}
                        >
                          {b.category}
                        </span>
                        {b.status === 'draft' ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-terra-soft text-[#a04120]">
                            Draft
                          </span>
                        ) : b.scheduledDate && b.scheduledDate > today ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-oat text-stone">
                            Scheduled
                          </span>
                        ) : null}
                      </span>
                      <span className={`text-[10px] ${active ? 'text-white/75' : 'text-stone'}`}>
                        {b.date}
                      </span>
                    </div>
                    <p className="font-display font-bold text-sm line-clamp-2">{b.title}</p>
                  </button>
                );
              })}
            </div>

            {/* Editor */}
            <div className="lg:col-span-8">
              {selectedBlog ? (
                <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-sage/10">
                    <div>
                      <h2 className="font-display font-bold text-xl text-forest">Edit Blog & SEO Fields</h2>
                      <Link
                        to={`/blogs/${selectedBlog.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sage hover:underline mt-0.5"
                      >
                        View Live Article <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                    <DeleteButton
                      label="Delete Post"
                      confirmLabel="Tap Again to Confirm"
                      onConfirm={() => deleteBlog(selectedBlog.id)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-forest mb-1">Article H1 Title</label>
                      <input
                        type="text"
                        value={selectedBlog.title}
                        onChange={(e) => updateBlog(selectedBlog.id, { title: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">URL Slug</label>
                      <input
                        type="text"
                        value={selectedBlog.slug}
                        onChange={(e) => updateBlog(selectedBlog.id, { slug: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">Category</label>
                      <select
                        value={selectedBlog.category}
                        onChange={(e) =>
                          updateBlog(selectedBlog.id, {
                            category: e.target.value as BlogPost['category'],
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      >
                        <option>Google Updates</option>
                        <option>Technical SEO</option>
                        <option>Local SEO</option>
                        <option>AI Search</option>
                        <option>Content Strategy</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">Focus Keyword</label>
                      <input
                        type="text"
                        value={selectedBlog.focusKeyword}
                        onChange={(e) => updateBlog(selectedBlog.id, { focusKeyword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">Publish Date</label>
                      <input
                        type="date"
                        value={selectedBlog.date}
                        onChange={(e) => updateBlog(selectedBlog.id, { date: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">Status</label>
                      <select
                        value={selectedBlog.status || 'published'}
                        onChange={(e) =>
                          updateBlog(selectedBlog.id, { status: e.target.value as 'published' | 'draft' })
                        }
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      >
                        <option value="published">Published (live on site)</option>
                        <option value="draft">Draft (hidden from visitors)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">
                        Schedule Publish Date (optional)
                      </label>
                      <input
                        type="date"
                        value={selectedBlog.scheduledDate || ''}
                        onChange={(e) => updateBlog(selectedBlog.id, { scheduledDate: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <ImageUploadField
                        label="Blog Featured Image"
                        value={selectedBlog.image}
                        onChange={(v) => updateBlog(selectedBlog.id, { image: v })}
                        placeholder="/images/blog-example.jpg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">Image Alt Text</label>
                      <input
                        type="text"
                        value={selectedBlog.imageAlt}
                        onChange={(e) => updateBlog(selectedBlog.id, { imageAlt: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                    </div>
                  </div>

                  {/* Per-Post SEO Meta */}
                  <div className="rounded-[1.75rem] bg-sage-mist/60 p-5 space-y-4 border border-sage/12">
                    <h3 className="font-display font-bold text-sm text-forest">
                      Per-Post SEO Meta Tags & SERP Preview
                    </h3>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-forest">SEO Title Tag</label>
                        <CharMeter value={selectedBlog.seoTitle} min={40} max={70} />
                      </div>
                      <input
                        type="text"
                        value={selectedBlog.seoTitle}
                        onChange={(e) => updateBlog(selectedBlog.id, { seoTitle: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-forest">Meta Description</label>
                        <CharMeter value={selectedBlog.metaDescription} min={120} max={165} />
                      </div>
                      <textarea
                        rows={3}
                        value={selectedBlog.metaDescription}
                        onChange={(e) =>
                          updateBlog(selectedBlog.id, { metaDescription: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-[1.25rem] text-sm clay-input resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">Meta Keywords</label>
                      <input
                        type="text"
                        value={selectedBlog.metaKeywords || ''}
                        onChange={(e) => updateBlog(selectedBlog.id, { metaKeywords: e.target.value })}
                        placeholder="comma, separated, keywords"
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                      <p className="text-[11px] text-stone mt-1">
                        Lowercased automatically on the site. Leave empty to auto-generate from the focus keyword +
                        tags.
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-forest mb-1">
                        Canonical URL (optional override)
                      </label>
                      <input
                        type="text"
                        value={selectedBlog.canonicalUrl || ''}
                        onChange={(e) => updateBlog(selectedBlog.id, { canonicalUrl: e.target.value })}
                        placeholder={`Auto: ${data.seo.baseUrl.replace(/\/$/, '')}/blogs/${selectedBlog.slug}`}
                        className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                      />
                      <p className="text-[11px] text-stone mt-1">
                        Leave empty to keep the automatic canonical (base URL + /blogs/slug). Enter a full URL to
                        override it.
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedBlog.featured}
                          onChange={(e) => updateBlog(selectedBlog.id, { featured: e.target.checked })}
                        />
                        Featured on Home Page
                      </label>
                    </div>
                    <div className="rounded-[1.25rem] bg-white p-3.5 border border-sage/10">
                      <p className="text-[11px] text-[#4d5156] truncate">
                        {selectedBlog.canonicalUrl.trim() ||
                          `${data.seo.baseUrl.replace(/\/$/, '')}/blogs/${selectedBlog.slug}`}
                      </p>
                      <p className="text-[15px] text-[#1a0dab] font-medium leading-snug">
                        {selectedBlog.seoTitle || selectedBlog.title}
                      </p>
                      <p className="text-xs text-[#4d5156] mt-0.5 line-clamp-2">
                        {selectedBlog.metaDescription}
                      </p>
                    </div>
                  </div>

                  {blogAudit && (
                    <div className="rounded-[1.75rem] bg-oat/55 p-5 space-y-3 border border-sage/12">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-sm text-forest">On-Page SEO Audit</h3>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            blogAudit.score >= 85
                              ? 'bg-sage-mist text-sage-deep'
                              : blogAudit.score >= 60
                              ? 'bg-oat text-stone'
                              : 'bg-terra-soft text-[#a04120]'
                          }`}
                        >
                          {blogAudit.score}/100
                        </span>
                      </div>
                      <div className="space-y-2">
                        {blogAudit.checks.map((c) => (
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
                    </div>
                  )}

                  <div>
                    <RichTextEditor
                      label="Excerpt (WYSIWYG)"
                      compact
                      minHeight={76}
                      value={selectedBlog.excerpt}
                      onChange={(html) => updateBlog(selectedBlog.id, { excerpt: html })}
                      placeholder="Write a short inviting summary..."
                    />
                  </div>

                  {/* Section Content Editor */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-sm text-forest">Article Sections (WYSIWYG)</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateBlog(selectedBlog.id, {
                            sections: [
                              ...selectedBlog.sections,
                              { heading: 'New Section Heading', paragraphs: ['<p>Write formatted content here.</p>'] },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-sage hover:underline"
                      >
                        + Add Section
                      </button>
                    </div>
                    {selectedBlog.sections.map((sec, idx) => (
                      <div key={idx} className="rounded-[1.5rem] bg-oat/55 p-4 space-y-3 border border-sage/8">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={sec.heading}
                            onChange={(e) => {
                              const next = [...selectedBlog.sections];
                              next[idx] = { ...sec, heading: e.target.value };
                              updateBlog(selectedBlog.id, { sections: next });
                            }}
                            className="flex-1 px-3.5 py-2 rounded-full text-sm font-semibold clay-input"
                          />
                          {selectedBlog.sections.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = selectedBlog.sections.filter((_, i) => i !== idx);
                                updateBlog(selectedBlog.id, { sections: next });
                              }}
                              className="p-2 rounded-full text-[#a04120] hover:bg-terra-soft"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <RichTextEditor
                          minHeight={150}
                          value={
                            sec.paragraphs.length > 1
                              ? sec.paragraphs
                                  .map((p) => (p.trim().startsWith('<') ? p : `<p>${p}</p>`))
                                  .join('')
                              : sec.paragraphs[0] || ''
                          }
                          onChange={(html) => {
                            const next = [...selectedBlog.sections];
                            next[idx] = {
                              ...sec,
                              paragraphs: [html],
                            };
                            updateBlog(selectedBlog.id, { sections: next });
                          }}
                          placeholder="Write your article content with headings, bold, lists, quotes, or links..."
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-[2.25rem] clay-card-static p-12 text-center text-stone">
                  Select a blog post on the left or create a new one.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SITE CONTENT, CONTACT & POPUP */}
        {tab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hero */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">Hero Section</h2>
              <input
                type="text"
                value={data.hero.badge}
                onChange={(e) => updateSiteData((p) => ({ ...p, hero: { ...p.hero, badge: e.target.value } }))}
                placeholder="Top badge"
                className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={data.hero.headlineLine1}
                  onChange={(e) =>
                    updateSiteData((p) => ({ ...p, hero: { ...p.hero, headlineLine1: e.target.value } }))
                  }
                  placeholder="Headline part 1"
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
                <input
                  type="text"
                  value={data.hero.headlineAccent}
                  onChange={(e) =>
                    updateSiteData((p) => ({ ...p, hero: { ...p.hero, headlineAccent: e.target.value } }))
                  }
                  placeholder="Italic accent word"
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
              </div>
              <input
                type="text"
                value={data.hero.headlineLine2}
                onChange={(e) =>
                  updateSiteData((p) => ({ ...p, hero: { ...p.hero, headlineLine2: e.target.value } }))
                }
                placeholder="Headline part 2"
                className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
              />
              <RichTextEditor
                label="Hero Subheadline (WYSIWYG)"
                compact
                minHeight={90}
                value={data.hero.subheadline}
                onChange={(html) =>
                  updateSiteData((p) => ({ ...p, hero: { ...p.hero, subheadline: html } }))
                }
                placeholder="Write a warm, clear introduction..."
              />
              <ImageUploadField
                label="Hero Portrait Image"
                value={data.hero.portraitImage}
                onChange={(v) => updateSiteData((p) => ({ ...p, hero: { ...p.hero, portraitImage: v } }))}
                placeholder="/images/hero-section.png"
              />
            </div>

            {/* About */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">About Section</h2>
              <input
                type="text"
                value={data.about.badge}
                onChange={(e) => updateSiteData((p) => ({ ...p, about: { ...p.about, badge: e.target.value } }))}
                placeholder="Section badge"
                className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
              />
              <input
                type="text"
                value={data.about.heading}
                onChange={(e) => updateSiteData((p) => ({ ...p, about: { ...p.about, heading: e.target.value } }))}
                placeholder="About heading"
                className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
              />
              {data.about.paragraphs.map((para, idx) => (
                <textarea
                  key={idx}
                  rows={4}
                  value={para}
                  onChange={(e) =>
                    updateSiteData((p) => {
                      const next = [...p.about.paragraphs];
                      next[idx] = e.target.value;
                      return { ...p, about: { ...p.about, paragraphs: next } };
                    })
                  }
                  placeholder={`Bio paragraph ${idx + 1}`}
                  className="w-full px-4 py-3 rounded-[1.25rem] text-sm clay-input resize-none"
                />
              ))}
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1.5">
                  Credentials / Highlights
                </label>
                <div className="space-y-2">
                  {data.about.credentialsPlaceholder.map((cred, idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={cred}
                      onChange={(e) =>
                        updateSiteData((p) => {
                          const next = [...p.about.credentialsPlaceholder];
                          next[idx] = e.target.value;
                          return { ...p, about: { ...p.about, credentialsPlaceholder: next } };
                        })
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  ))}
                </div>
              </div>
              <ImageUploadField
                label="About Section Image"
                value={data.about.image}
                onChange={(v) => updateSiteData((p) => ({ ...p, about: { ...p.about, image: v } }))}
                placeholder="/images/aboutimg.jpg"
              />
            </div>

            {/* Contact & FormSubmit */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">
                Contact Details & FormSubmit Inbox
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone mb-1">Display Email</label>
                  <input
                    type="email"
                    value={data.contact.email}
                    onChange={(e) =>
                      updateSiteData((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))
                    }
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone mb-1">
                    FormSubmit Receiving Email
                  </label>
                  <input
                    type="email"
                    value={data.contact.formSubmitEmail}
                    onChange={(e) =>
                      updateSiteData((p) => ({
                        ...p,
                        contact: { ...p.contact, formSubmitEmail: e.target.value },
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone mb-1">Phone Display</label>
                  <input
                    type="text"
                    value={data.contact.phoneDisplay}
                    onChange={(e) =>
                      updateSiteData((p) => ({
                        ...p,
                        contact: { ...p.contact, phoneDisplay: e.target.value },
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone mb-1">
                    WhatsApp Number (digits only)
                  </label>
                  <input
                    type="text"
                    value={data.contact.whatsappNumber}
                    onChange={(e) =>
                      updateSiteData((p) => ({
                        ...p,
                        contact: { ...p.contact, whatsappNumber: e.target.value },
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">LinkedIn URL</label>
                <input
                  type="url"
                  value={data.contact.linkedinUrl}
                  onChange={(e) =>
                    updateSiteData((p) => ({
                      ...p,
                      contact: { ...p.contact, linkedinUrl: e.target.value },
                    }))
                  }
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">Delhi Location Text</label>
                <input
                  type="text"
                  value={data.contact.location}
                  onChange={(e) =>
                    updateSiteData((p) => ({
                      ...p,
                      contact: { ...p.contact, location: e.target.value },
                    }))
                  }
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">Experience Stats</h2>
              <div className="space-y-3">
                {data.stats.map((st, idx) => (
                  <div key={st.id} className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={st.value}
                      onChange={(e) =>
                        updateSiteData((p) => {
                          const next = [...p.stats];
                          next[idx] = { ...st, value: e.target.value };
                          return { ...p, stats: next };
                        })
                      }
                      className="px-3 py-2 rounded-full text-xs font-bold clay-input"
                    />
                    <input
                      type="text"
                      value={st.label}
                      onChange={(e) =>
                        updateSiteData((p) => {
                          const next = [...p.stats];
                          next[idx] = { ...st, label: e.target.value };
                          return { ...p, stats: next };
                        })
                      }
                      className="px-3 py-2 rounded-full text-xs clay-input"
                    />
                    <input
                      type="text"
                      value={st.note}
                      onChange={(e) =>
                        updateSiteData((p) => {
                          const next = [...p.stats];
                          next[idx] = { ...st, note: e.target.value };
                          return { ...p, stats: next };
                        })
                      }
                      className="px-3 py-2 rounded-full text-xs clay-input"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Scroll Popup Settings */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-forest">Scroll Popup Settings</h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.popup.enabled}
                    onChange={(e) =>
                      updateSiteData((p) => ({ ...p, popup: { ...p.popup, enabled: e.target.checked } }))
                    }
                  />
                  Enabled
                </label>
              </div>
              <input
                type="text"
                value={data.popup.message}
                onChange={(e) =>
                  updateSiteData((p) => ({ ...p, popup: { ...p.popup, message: e.target.value } }))
                }
                placeholder="Main popup message"
                className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
              />
              <input
                type="text"
                value={data.popup.subMessage}
                onChange={(e) =>
                  updateSiteData((p) => ({ ...p, popup: { ...p.popup, subMessage: e.target.value } }))
                }
                placeholder="Small supporting line under the message"
                className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
              />
              <input
                type="text"
                value={data.popup.buttonLabel}
                onChange={(e) =>
                  updateSiteData((p) => ({ ...p, popup: { ...p.popup, buttonLabel: e.target.value } }))
                }
                placeholder="Popup button label"
                className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone mb-1">Scroll Depth (%)</label>
                  <input
                    type="number"
                    min={10}
                    max={95}
                    value={data.popup.scrollPercent}
                    onChange={(e) =>
                      updateSiteData((p) => ({
                        ...p,
                        popup: {
                          ...p.popup,
                          scrollPercent: Math.min(95, Math.max(10, Number(e.target.value) || 10)),
                        },
                      }))
                    }
                    className="w-full px-4 py-2 rounded-full text-sm clay-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone mb-1">Delay (seconds)</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={data.popup.delaySeconds}
                    onChange={(e) =>
                      updateSiteData((p) => ({
                        ...p,
                        popup: {
                          ...p.popup,
                          delaySeconds: Math.min(30, Math.max(0, Number(e.target.value) || 0)),
                        },
                      }))
                    }
                    className="w-full px-4 py-2 rounded-full text-sm clay-input"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={resetScrollPopupSession}
                className="px-5 py-2.5 rounded-full clay-btn-secondary text-xs font-semibold text-forest inline-flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Session & Test Popup Again
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: SERVICES & PACKAGES */}
        {tab === 'services' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-2xl text-forest">Services ({data.services.length})</h2>
                <button
                  type="button"
                  onClick={handleCreateService}
                  className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Add Service
                </button>
              </div>
              <Reorder.Group
                as="div"
                axis="y"
                values={data.services}
                onReorder={(values) => updateSiteData((p) => ({ ...p, services: values }))}
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                {data.services.map((srv) => (
                  <ReorderableItem key={srv.id} value={srv}>
                    {(grip) => <ServiceAdminCard srv={srv} grip={grip} />}
                  </ReorderableItem>
                ))}
              </Reorder.Group>
            </div>

            <div className="space-y-4">
              <h2 className="font-display font-bold text-2xl text-forest">Hire Me Packages</h2>
              <Reorder.Group
                as="div"
                axis="y"
                values={data.packages}
                onReorder={(values) => updateSiteData((p) => ({ ...p, packages: values }))}
                className="grid grid-cols-1 md:grid-cols-3 gap-5"
              >
                {data.packages.map((pkg) => (
                  <ReorderableItem key={pkg.id} value={pkg}>
                    {(grip) => <PackageAdminCard pkg={pkg} grip={grip} />}
                  </ReorderableItem>
                ))}
              </Reorder.Group>
            </div>
          </div>
        )}

        {/* TAB 6: TESTIMONIALS & FAQS */}
        {tab === 'social' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Testimonials */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-forest">Testimonials</h2>
                <button
                  type="button"
                  onClick={() =>
                    addTestimonial({
                      name: '[Client Name]',
                      role: 'Founder',
                      company: '[Company Name]',
                      quote: 'Share a verified client testimonial here.',
                      metric: '[+XX% Growth]',
                    })
                  }
                  className="px-4 py-2 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <Reorder.Group
                as="div"
                axis="y"
                values={data.testimonials}
                onReorder={(values) => updateSiteData((p) => ({ ...p, testimonials: values }))}
                className="space-y-4"
              >
                {data.testimonials.map((t) => (
                  <ReorderableItem key={t.id} value={t}>
                    {(grip) => <TestimonialAdminCard item={t} grip={grip} />}
                  </ReorderableItem>
                ))}
              </Reorder.Group>
            </div>

            {/* FAQs */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-forest">FAQs (Feeds FAQPage Schema)</h2>
                <button
                  type="button"
                  onClick={() =>
                    addFaq({
                      question: 'New FAQ Question?',
                      answer: 'Provide a concise, helpful answer for visitors and Google snippets.',
                    })
                  }
                  className="px-4 py-2 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <Reorder.Group
                as="div"
                axis="y"
                values={data.faqs}
                onReorder={(values) => updateSiteData((p) => ({ ...p, faqs: values }))}
                className="space-y-4"
              >
                {data.faqs.map((f) => (
                  <ReorderableItem key={f.id} value={f}>
                    {(grip) => <FaqAdminCard faq={f} grip={grip} />}
                  </ReorderableItem>
                ))}
              </Reorder.Group>
            </div>
          </div>
        )}

        {/* TAB: NAV & FOOTER */}
        {tab === 'navfooter' && (
          <div className="space-y-6">
            {/* Navigation bar */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-xl text-forest">Navigation Bar</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateSiteData((p) => ({
                      ...p,
                      nav: {
                        ...p.nav,
                        items: [
                          ...p.nav.items,
                          { id: `nav-${Date.now()}`, label: 'New Link', path: '/contact' },
                        ],
                      },
                    }))
                  }
                  className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Nav Item
                </button>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">
                  Brand subtext (shown under the logo)
                </label>
                <input
                  type="text"
                  value={data.nav.brandSubtext}
                  onChange={(e) =>
                    updateSiteData((p) => ({ ...p, nav: { ...p.nav, brandSubtext: e.target.value } }))
                  }
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
              </div>
              <Reorder.Group
                as="div"
                axis="y"
                values={data.nav.items}
                onReorder={(values) => updateSiteData((p) => ({ ...p, nav: { ...p.nav, items: values } }))}
                className="space-y-2.5"
              >
                {data.nav.items.map((item) => (
                  <ReorderableItem key={item.id} value={item}>
                    {(grip) => (
                      <div className="flex items-center gap-2 rounded-[1.5rem] bg-oat/55 border border-sage/10 p-2.5">
                        {grip}
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) =>
                            updateSiteData((p) => ({
                              ...p,
                              nav: {
                                ...p.nav,
                                items: p.nav.items.map((x) =>
                                  x.id === item.id ? { ...x, label: e.target.value } : x
                                ),
                              },
                            }))
                          }
                          className="flex-1 px-3.5 py-2 rounded-full text-sm font-semibold clay-input"
                        />
                        <input
                          type="text"
                          value={item.path}
                          onChange={(e) =>
                            updateSiteData((p) => ({
                              ...p,
                              nav: {
                                ...p.nav,
                                items: p.nav.items.map((x) =>
                                  x.id === item.id ? { ...x, path: e.target.value } : x
                                ),
                              },
                            }))
                          }
                          placeholder="/path"
                          className="w-44 px-3.5 py-2 rounded-full text-xs font-mono clay-input"
                        />
                        <DeleteButton
                          withText={false}
                          small
                          onConfirm={() =>
                            updateSiteData((p) => ({
                              ...p,
                              nav: { ...p.nav, items: p.nav.items.filter((x) => x.id !== item.id) },
                            }))
                          }
                        />
                      </div>
                    )}
                  </ReorderableItem>
                ))}
              </Reorder.Group>
              <p className="text-[11px] text-stone">
                Drag the grip to reorder. Paths must match site routes: /, /blogs, /tools, /tool/bulk-url-opener,
                /contact, /hire-me. These links appear in the navbar (desktop and mobile). The footer has its own
                separate navigation list below.
              </p>
            </div>

            {/* Footer */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">Footer Section</h2>
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">
                  Brand subtext (under the footer logo)
                </label>
                <input
                  type="text"
                  value={data.footer.brandSubtext}
                  onChange={(e) =>
                    updateSiteData((p) => ({ ...p, footer: { ...p.footer, brandSubtext: e.target.value } }))
                  }
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">Brand tagline</label>
                <textarea
                  rows={3}
                  value={data.footer.tagline}
                  onChange={(e) =>
                    updateSiteData((p) => ({ ...p, footer: { ...p.footer, tagline: e.target.value } }))
                  }
                  className="w-full px-4 py-3 rounded-[1.25rem] text-sm clay-input resize-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">Bottom note</label>
                <input
                  type="text"
                  value={data.footer.note}
                  onChange={(e) =>
                    updateSiteData((p) => ({ ...p, footer: { ...p.footer, note: e.target.value } }))
                  }
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">Copyright text</label>
                <input
                  type="text"
                  value={data.footer.copyright}
                  onChange={(e) =>
                    updateSiteData((p) => ({ ...p, footer: { ...p.footer, copyright: e.target.value } }))
                  }
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
                <p className="text-[11px] text-stone mt-1">
                  Placeholders: {'{year}'} inserts the current year, {'{site}'} inserts the site name.
                </p>
              </div>

              {/* Footer navigation */}
              <div className="pt-3 border-t border-sage/10 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display font-bold text-sm text-forest">Footer Navigation</h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateSiteData((p) => ({
                        ...p,
                        footer: {
                          ...p.footer,
                          navItems: [
                            ...p.footer.navItems,
                            { id: `fnav-${Date.now()}`, label: 'New Link', path: '/contact' },
                          ],
                        },
                      }))
                    }
                    className="px-4 py-2 rounded-full clay-btn-secondary text-forest text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Footer Link
                  </button>
                </div>
                <Reorder.Group
                  as="div"
                  axis="y"
                  values={data.footer.navItems}
                  onReorder={(values) =>
                    updateSiteData((p) => ({ ...p, footer: { ...p.footer, navItems: values } }))
                  }
                  className="space-y-2.5"
                >
                  {data.footer.navItems.map((item) => (
                    <ReorderableItem key={item.id} value={item}>
                      {(grip) => (
                        <div className="flex items-center gap-2 rounded-[1.5rem] bg-oat/55 border border-sage/10 p-2.5">
                          {grip}
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) =>
                              updateSiteData((p) => ({
                                ...p,
                                footer: {
                                  ...p.footer,
                                  navItems: p.footer.navItems.map((x) =>
                                    x.id === item.id ? { ...x, label: e.target.value } : x
                                  ),
                                },
                              }))
                            }
                            className="flex-1 px-3.5 py-2 rounded-full text-sm font-semibold clay-input"
                          />
                          <input
                            type="text"
                            value={item.path}
                            onChange={(e) =>
                              updateSiteData((p) => ({
                                ...p,
                                footer: {
                                  ...p.footer,
                                  navItems: p.footer.navItems.map((x) =>
                                    x.id === item.id ? { ...x, path: e.target.value } : x
                                  ),
                                },
                              }))
                            }
                            placeholder="/path"
                            className="w-44 px-3.5 py-2 rounded-full text-xs font-mono clay-input"
                          />
                          <DeleteButton
                            withText={false}
                            small
                            onConfirm={() =>
                              updateSiteData((p) => ({
                                ...p,
                                footer: {
                                  ...p.footer,
                                  navItems: p.footer.navItems.filter((x) => x.id !== item.id),
                                },
                              }))
                            }
                          />
                        </div>
                      )}
                    </ReorderableItem>
                  ))}
                </Reorder.Group>
                <p className="text-[11px] text-stone">
                  This list is independent from the navbar above. The Admin &amp; SEO Studio link is always added
                  automatically after these.
                </p>
              </div>

              {/* Footer contact details */}
              <div className="pt-3 border-t border-sage/10 space-y-3">
                <h3 className="font-display font-bold text-sm text-forest">Footer Contact Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-stone mb-1">Location</label>
                    <input
                      type="text"
                      value={data.contact.location}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, contact: { ...p.contact, location: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone mb-1">Phone (display)</label>
                    <input
                      type="text"
                      value={data.contact.phoneDisplay}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, contact: { ...p.contact, phoneDisplay: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone mb-1">Phone (click-to-call)</label>
                    <input
                      type="text"
                      value={data.contact.phoneHref}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, contact: { ...p.contact, phoneHref: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone mb-1">Email</label>
                    <input
                      type="email"
                      value={data.contact.email}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone mb-1">LinkedIn URL</label>
                    <input
                      type="text"
                      value={data.contact.linkedinUrl}
                      onChange={(e) =>
                        updateSiteData((p) => ({ ...p, contact: { ...p.contact, linkedinUrl: e.target.value } }))
                      }
                      className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-stone">
                  These fields also power the Site Content contact card, the Contact page, and the floating buttons.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PAGE COPY */}
        {tab === 'copy' && (
          <div className="space-y-6">
            {/* Homepage */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">Homepage Copy</h2>
              <CopyField
                label="Services section heading"
                value={data.copy.servicesHeading}
                onChange={(v) => copySet({ servicesHeading: v })}
              />
              <CopyField
                label="Services section subtext"
                textarea
                value={data.copy.servicesSubtext}
                onChange={(v) => copySet({ servicesSubtext: v })}
              />
              <CopyField
                label="Process section heading"
                value={data.copy.processHeading}
                onChange={(v) => copySet({ processHeading: v })}
              />
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="block text-[11px] font-semibold text-stone">Process steps</span>
                  <button
                    type="button"
                    onClick={() =>
                      copySet({
                        processSteps: [
                          ...data.copy.processSteps,
                          { id: `step-${Date.now()}`, title: 'New Step', desc: 'Describe this step.' },
                        ],
                      })
                    }
                    className="px-4 py-2 rounded-full bg-oat text-forest text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Step
                  </button>
                </div>
                <Reorder.Group
                  as="div"
                  axis="y"
                  values={data.copy.processSteps}
                  onReorder={(values) => copySet({ processSteps: values })}
                  className="space-y-2.5"
                >
                  {data.copy.processSteps.map((s) => (
                    <ReorderableItem key={s.id} value={s}>
                      {(grip) => (
                        <div className="flex items-start gap-2 rounded-[1.5rem] bg-oat/55 border border-sage/10 p-2.5">
                          <div className="pt-1.5">{grip}</div>
                          <div className="flex-1 space-y-2 min-w-0">
                            <input
                              type="text"
                              value={s.title}
                              onChange={(e) =>
                                copySet({
                                  processSteps: data.copy.processSteps.map((x) =>
                                    x.id === s.id ? { ...x, title: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-full text-sm font-semibold clay-input"
                            />
                            <textarea
                              rows={2}
                              value={s.desc}
                              onChange={(e) =>
                                copySet({
                                  processSteps: data.copy.processSteps.map((x) =>
                                    x.id === s.id ? { ...x, desc: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-[1rem] text-xs clay-input resize-none"
                            />
                          </div>
                          <DeleteButton
                            withText={false}
                            small
                            onConfirm={() =>
                              copySet({
                                processSteps: data.copy.processSteps.filter((x) => x.id !== s.id),
                              })
                            }
                          />
                        </div>
                      )}
                    </ReorderableItem>
                  ))}
                </Reorder.Group>
                <p className="text-[11px] text-stone mt-2">Step numbers (01, 02, ...) are assigned automatically.</p>
              </div>
              <CopyField
                label="Blogs section heading"
                value={data.copy.blogsHeading}
                onChange={(v) => copySet({ blogsHeading: v })}
              />
              <CopyField
                label="Testimonials badge"
                value={data.copy.testimonialsBadge}
                onChange={(v) => copySet({ testimonialsBadge: v })}
              />
              <CopyField
                label="Testimonials heading"
                value={data.copy.testimonialsHeading}
                onChange={(v) => copySet({ testimonialsHeading: v })}
              />
              <CopyField
                label="FAQs heading"
                value={data.copy.faqsHeading}
                onChange={(v) => copySet({ faqsHeading: v })}
              />
              <CopyField
                label="Final CTA heading"
                value={data.copy.finalCtaHeading}
                onChange={(v) => copySet({ finalCtaHeading: v })}
              />
              <CopyField
                label="Final CTA text"
                textarea
                value={data.copy.finalCtaText}
                onChange={(v) => copySet({ finalCtaText: v })}
              />
            </div>

            {/* Page headings */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">Page Headings & Forms</h2>
              <CopyField
                label="Contact page heading"
                value={data.copy.contactHeading}
                onChange={(v) => copySet({ contactHeading: v })}
              />
              <StringListEditor
                label="Contact form topics (dropdown)"
                values={data.copy.contactTopics}
                onChange={(v) => copySet({ contactTopics: v })}
              />
              <CopyField
                label="Hire Me page heading"
                value={data.copy.hireMeHeading}
                onChange={(v) => copySet({ hireMeHeading: v })}
              />
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="block text-[11px] font-semibold text-stone">Trust points (Hire Me page)</span>
                  <button
                    type="button"
                    onClick={() =>
                      copySet({
                        hireMeTrustPoints: [
                          ...data.copy.hireMeTrustPoints,
                          { id: `trust-${Date.now()}`, title: 'New Point', desc: 'Describe this point.' },
                        ],
                      })
                    }
                    className="px-4 py-2 rounded-full bg-oat text-forest text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Point
                  </button>
                </div>
                <Reorder.Group
                  as="div"
                  axis="y"
                  values={data.copy.hireMeTrustPoints}
                  onReorder={(values) => copySet({ hireMeTrustPoints: values })}
                  className="space-y-2.5"
                >
                  {data.copy.hireMeTrustPoints.map((item) => (
                    <ReorderableItem key={item.id} value={item}>
                      {(grip) => (
                        <div className="flex items-start gap-2 rounded-[1.5rem] bg-oat/55 border border-sage/10 p-2.5">
                          <div className="pt-1.5">{grip}</div>
                          <div className="flex-1 space-y-2 min-w-0">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                copySet({
                                  hireMeTrustPoints: data.copy.hireMeTrustPoints.map((x) =>
                                    x.id === item.id ? { ...x, title: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-full text-sm font-semibold clay-input"
                            />
                            <textarea
                              rows={2}
                              value={item.desc}
                              onChange={(e) =>
                                copySet({
                                  hireMeTrustPoints: data.copy.hireMeTrustPoints.map((x) =>
                                    x.id === item.id ? { ...x, desc: e.target.value } : x
                                  ),
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-[1rem] text-xs clay-input resize-none"
                            />
                          </div>
                          <DeleteButton
                            withText={false}
                            small
                            onConfirm={() =>
                              copySet({
                                hireMeTrustPoints: data.copy.hireMeTrustPoints.filter((x) => x.id !== item.id),
                              })
                            }
                          />
                        </div>
                      )}
                    </ReorderableItem>
                  ))}
                </Reorder.Group>
              </div>
              <CopyField
                label="Hire Me brief form heading"
                value={data.copy.hireMeBriefHeading}
                onChange={(v) => copySet({ hireMeBriefHeading: v })}
              />
              <CopyField
                label="Blogs page heading"
                value={data.copy.blogsPageHeading}
                onChange={(v) => copySet({ blogsPageHeading: v })}
              />
              <StringListEditor
                label="Blog categories (filter chips)"
                hint="'All' is always added automatically as the first filter."
                values={data.copy.blogCategories}
                onChange={(v) => copySet({ blogCategories: v })}
              />
              <CopyField
                label="Blog sidebar CTA heading"
                value={data.copy.blogSidebarCtaHeading}
                onChange={(v) => copySet({ blogSidebarCtaHeading: v })}
              />
              <CopyField
                label="Blog sidebar CTA text"
                textarea
                value={data.copy.blogSidebarCtaText}
                onChange={(v) => copySet({ blogSidebarCtaText: v })}
              />
              <CopyField
                label="Blog sidebar CTA button"
                value={data.copy.blogSidebarCtaButton}
                onChange={(v) => copySet({ blogSidebarCtaButton: v })}
              />
            </div>

            {/* Chatbot */}
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <h2 className="font-display font-bold text-xl text-forest">Chatbot Copy</h2>
              <p className="text-[11px] text-stone">
                Placeholders: {'{name}'} inserts the visitor's name and {'{site}'} inserts the site name.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CopyField label="Header title" value={cb.headerTitle} onChange={(v) => chatbotSet({ headerTitle: v })} />
                <CopyField
                  label="Header subtitle"
                  value={cb.headerSubtitle}
                  onChange={(v) => chatbotSet({ headerSubtitle: v })}
                />
              </div>
              <CopyField label="Welcome message" textarea value={cb.welcome} onChange={(v) => chatbotSet({ welcome: v })} />
              <CopyField label="Ask name" value={cb.askName} onChange={(v) => chatbotSet({ askName: v })} />
              <CopyField
                label="Restart intro"
                textarea
                value={cb.restartIntro}
                onChange={(v) => chatbotSet({ restartIntro: v })}
              />
              <CopyField
                label="Ask business"
                hint="Use {name} to greet the visitor by name."
                value={cb.askBusiness}
                onChange={(v) => chatbotSet({ askBusiness: v })}
              />
              <CopyField label="Ask location" value={cb.askLocation} onChange={(v) => chatbotSet({ askLocation: v })} />
              <CopyField label="Ask goal" value={cb.askGoal} onChange={(v) => chatbotSet({ askGoal: v })} />
              <CopyField label="Ask budget" value={cb.askBudget} onChange={(v) => chatbotSet({ askBudget: v })} />
              <CopyField label="Ask email" value={cb.askEmail} onChange={(v) => chatbotSet({ askEmail: v })} />
              <CopyField label="Ask phone" value={cb.askPhone} onChange={(v) => chatbotSet({ askPhone: v })} />
              <CopyField
                label="Confirm message"
                hint="Use {site} to insert the site name."
                textarea
                value={cb.confirmTemplate}
                onChange={(v) => chatbotSet({ confirmTemplate: v })}
              />
              <CopyField
                label="Success message"
                hint="Use {name} to thank the visitor by name."
                textarea
                value={cb.successTemplate}
                onChange={(v) => chatbotSet({ successTemplate: v })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CopyField label="Send button" value={cb.sendButton} onChange={(v) => chatbotSet({ sendButton: v })} />
                <CopyField
                  label="WhatsApp button"
                  value={cb.whatsappButton}
                  onChange={(v) => chatbotSet({ whatsappButton: v })}
                />
              </div>
              <StringListEditor
                label="Location quick replies"
                values={cb.locationOptions}
                onChange={(v) => chatbotSet({ locationOptions: v })}
              />
              <StringListEditor
                label="Goal quick replies"
                values={cb.goalOptions}
                onChange={(v) => chatbotSet({ goalOptions: v })}
              />
              <StringListEditor
                label="Budget quick replies"
                values={cb.budgetOptions}
                onChange={(v) => chatbotSet({ budgetOptions: v })}
              />
            </div>
          </div>
        )}

        {/* TAB: REDIRECTS */}
        {tab === 'redirects' && (
          <div className="space-y-6">
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-xl text-forest">Redirects</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateSiteData((p) => ({
                      ...p,
                      redirects: [
                        ...p.redirects,
                        { id: `redir-${Date.now()}`, from: '/old-url', to: '/new-url', permanent: true },
                      ],
                    }))
                  }
                  className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Redirect
                </button>
              </div>
              <p className="text-[11px] text-stone">
                Rules run right after the page loads and apply to all visitors once deployed. For true CDN-level
                301/302 redirects, copy the vercel.json block below into your vercel.json file.
              </p>
              {data.redirects.length === 0 ? (
                <p className="text-sm text-stone">
                  No redirects yet. Add one to map an old URL to a new one (e.g., /blog → /blogs).
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.redirects.map((rule) => (
                    <div
                      key={rule.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-[1.5rem] bg-oat/55 border border-sage/10 p-2.5"
                    >
                      <input
                        type="text"
                        value={rule.from}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            redirects: p.redirects.map((x) =>
                              x.id === rule.id ? { ...x, from: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder="/old-url"
                        className="flex-1 px-3.5 py-2 rounded-full text-sm font-mono clay-input"
                      />
                      <ArrowRight className="w-4 h-4 text-stone shrink-0 hidden sm:block" />
                      <input
                        type="text"
                        value={rule.to}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            redirects: p.redirects.map((x) =>
                              x.id === rule.id ? { ...x, to: e.target.value } : x
                            ),
                          }))
                        }
                        placeholder="/new-url or https://..."
                        className="flex-1 px-3.5 py-2 rounded-full text-sm font-mono clay-input"
                      />
                      <select
                        value={rule.permanent ? 'permanent' : 'temporary'}
                        onChange={(e) =>
                          updateSiteData((p) => ({
                            ...p,
                            redirects: p.redirects.map((x) =>
                              x.id === rule.id ? { ...x, permanent: e.target.value === 'permanent' } : x
                            ),
                          }))
                        }
                        className="px-3 py-2 rounded-full text-xs clay-input"
                      >
                        <option value="permanent">Permanent (308)</option>
                        <option value="temporary">Temporary (307)</option>
                      </select>
                      <DeleteButton
                        withText={false}
                        small
                        onConfirm={() =>
                          updateSiteData((p) => ({
                            ...p,
                            redirects: p.redirects.filter((x) => x.id !== rule.id),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-3">
              <h2 className="font-display font-bold text-xl text-forest">vercel.json Export</h2>
              <p className="text-sm text-stone">
                Merge this block into your vercel.json (keep the existing "rewrites" key) for CDN-level redirects:
              </p>
              <pre className="rounded-[1.25rem] bg-forest text-cream text-[11px] leading-relaxed p-4 overflow-x-auto max-h-56">
                {vercelRedirectsJson}
              </pre>
              <button
                type="button"
                onClick={handleCopyVercelRedirects}
                className="px-5 py-2.5 rounded-full clay-btn-secondary text-forest text-xs font-semibold inline-flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Block
              </button>
            </div>
          </div>
        )}

        {/* TAB 7: LEAD DELIVERY (WEB3FORMS) */}
        {tab === 'leads' && (
          <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-7 space-y-4">
            <h2 className="font-display font-bold text-xl text-forest">Lead Delivery Setup</h2>
            <p className="text-sm text-stone leading-relaxed">
              Leads from the contact form, Hire Me brief, and chatbot are delivered straight to your email and your
              Web3Forms dashboard, where every submission can be viewed, searched, and managed. This website does not
              store or display leads itself.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-stone mb-1">
                  Web3Forms Access Key (recommended)
                </label>
                <input
                  type="text"
                  value={web3Key}
                  onChange={(e) => setWeb3Key(e.target.value)}
                  placeholder="Paste your free Web3Forms access key"
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveWeb3Key}
                className="px-5 py-2.5 rounded-full clay-btn-secondary text-forest text-xs font-semibold"
              >
                Save Key
              </button>
            </div>
            {web3Status && (
              <p className="text-xs font-semibold text-sage-deep bg-sage-mist rounded-[1.25rem] px-4 py-3">
                {web3Status}
              </p>
            )}
            <p className="text-[11px] text-stone">
              With a key saved, leads are sent through Web3Forms first (fast, with a permanent dashboard). Without it,
              or if Web3Forms fails, leads fall back to the receiving email configured in Site Content. Create or
              manage your key at web3forms.com.
            </p>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}
