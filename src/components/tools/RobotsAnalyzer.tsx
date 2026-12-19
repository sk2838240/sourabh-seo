import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

interface RobotsIssue {
  status: 'pass' | 'warn' | 'fail';
  label: string;
  detail: string;
}

export function RobotsAnalyzer() {
  const [content, setContent] = useState('');

  const result = useMemo(() => {
    if (!content.trim()) return null;
    const issues: RobotsIssue[] = [];
    const lines = content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));

    const userAgents: string[] = [];
    const disallows: string[] = [];
    const allows: string[] = [];
    const sitemaps: string[] = [];

    lines.forEach((line) => {
      const lower = line.toLowerCase();
      if (lower.startsWith('user-agent:')) userAgents.push(line.split(':')[1]?.trim() || '');
      else if (lower.startsWith('disallow:')) disallows.push(line.split(':')[1]?.trim() || '');
      else if (lower.startsWith('allow:')) allows.push(line.split(':')[1]?.trim() || '');
      else if (lower.startsWith('sitemap:')) sitemaps.push(line.split(':')[1]?.trim() || '');
    });

    const hasWildcard = userAgents.some((ua) => ua === '*');
    if (userAgents.length === 0) {
      issues.push({ status: 'warn', label: 'No User-agent rules', detail: 'Crawlers will treat the file as "allow everything".' });
    } else if (hasWildcard) {
      issues.push({ status: 'pass', label: 'User-agent: * present', detail: 'Rules apply to all crawlers.' });
    } else {
      issues.push({ status: 'warn', label: 'No wildcard user-agent', detail: 'Only specific crawlers are addressed.' });
    }

    const blocksAll = disallows.includes('/');
    if (blocksAll) {
      issues.push({
        status: 'fail',
        label: 'Disallow: / found',
        detail: 'This blocks every crawler from the entire site. Make sure this is intentional.',
      });
    } else {
      issues.push({ status: 'pass', label: 'Site not fully blocked', detail: `${disallows.length} path rule(s), ${allows.length} allow rule(s).` });
    }

    if (sitemaps.length > 0) {
      issues.push({ status: 'pass', label: 'Sitemap declared', detail: sitemaps.join(', ') });
    } else {
      issues.push({ status: 'warn', label: 'No Sitemap line', detail: 'Add "Sitemap: https://your-site.com/sitemap.xml" to help discovery.' });
    }

    const dangerous = disallows.filter((d) => d.toLowerCase().includes('/wp-admin') || d === '/');
    if (dangerous.length > 0 && !blocksAll) {
      issues.push({ status: 'warn', label: 'Sensitive paths blocked', detail: `${dangerous.join(', ')} are hidden from crawlers.` });
    }

    return { issues, stats: { userAgents: userAgents.length, disallows: disallows.length, allows: allows.length, sitemaps: sitemaps.length } };
  }, [content]);

  return (
    <div className="space-y-4">
      <textarea
        rows={7}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Paste your robots.txt content here..."
        className="w-full px-4 py-3 rounded-[1.5rem] text-xs font-mono clay-input resize-none"
      />
      {result && (
        <div className="rounded-[1.5rem] bg-oat/55 border border-sage/12 p-5 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-1">
            {[
              { label: 'User-agents', value: result.stats.userAgents },
              { label: 'Disallow rules', value: result.stats.disallows },
              { label: 'Allow rules', value: result.stats.allows },
              { label: 'Sitemaps', value: result.stats.sitemaps },
            ].map((s) => (
              <div key={s.label} className="rounded-[1.25rem] bg-white border border-sage/10 px-3 py-3 text-center">
                <p className="font-display font-bold text-lg text-forest">{s.value}</p>
                <p className="text-[10px] font-semibold text-stone leading-tight mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            {result.issues.map((issue) => (
              <div key={issue.label} className="flex items-start gap-2.5 text-xs">
                {issue.status === 'pass' ? (
                  <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                ) : issue.status === 'warn' ? (
                  <AlertTriangle className="w-4 h-4 text-terra shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-semibold text-forest">{issue.label}</span>
                  <span className="text-stone"> · {issue.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="text-[11px] text-stone">Runs locally in your browser. Nothing is uploaded.</p>
    </div>
  );
}