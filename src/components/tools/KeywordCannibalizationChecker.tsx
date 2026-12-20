import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, FileSpreadsheet, FileUp, ShieldCheck, Trash2 } from 'lucide-react';

interface CannibalEntry {
  page: string;
  position: number | null;
  clicks: number;
  impressions: number;
}

interface CannibalGroup {
  keyword: string;
  entries: CannibalEntry[];
  severity: 'high' | 'medium' | 'low';
  totalImpressions: number;
  totalClicks: number;
}

const SAMPLE_CSV = `page,query,clicks,impressions,position
https://yoursite.com/delhi-seo-services,seo expert in delhi,45,1200,4.2
https://yoursite.com/seo-services-delhi,seo expert in delhi,12,850,7.8
https://yoursite.com/local-seo-guide,local seo delhi,8,410,9.1
https://yoursite.com/delhi-local-seo-expert,local seo delhi,3,220,13.4
https://yoursite.com/technical-seo-checklist,technical seo audit,21,640,5.6
https://yoursite.com/seo-audit-delhi,technical seo audit,5,180,11.2`;

function parseNumber(value: string | undefined): number {
  const n = parseFloat((value || '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function detectDelimiter(headerLine: string): string {
  if (headerLine.includes('\t')) return '\t';
  if ((headerLine.match(/;/g) || []).length > (headerLine.match(/,/g) || []).length) return ';';
  return ',';
}

function splitLine(line: string, delimiter: string): string[] {
  return line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, ''));
}

function parseCsv(text: string): CannibalGroup[] {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) {
    throw new Error('Not enough rows. Your CSV needs a header row plus at least one data row.');
  }

  const delimiter = detectDelimiter(lines[0]);
  const header = splitLine(lines[0], delimiter).map((h) => h.toLowerCase());

  let pageIdx = header.findIndex((h) => /page|url|link|path/.test(h));
  let queryIdx = header.findIndex((h) => /quer|keyword|search|term/.test(h));
  let clicksIdx = header.findIndex((h) => /click/.test(h));
  let impressionsIdx = header.findIndex((h) => /impression|impr/.test(h));
  let positionIdx = header.findIndex((h) => /position|pos|rank/.test(h));
  let startIdx = 0;

  const headerLooksValid = pageIdx !== -1 && queryIdx !== -1;
  if (!headerLooksValid) {
    pageIdx = 0;
    queryIdx = 1;
    clicksIdx = 2;
    impressionsIdx = 3;
    positionIdx = 4;
    startIdx = 0;
  }

  const byKeyword = new Map<string, CannibalEntry[]>();
  for (let i = startIdx; i < lines.length; i++) {
    const cells = splitLine(lines[i], delimiter);
    const page = cells[pageIdx] || '';
    const keyword = cells[queryIdx] || '';
    if (!page || !keyword || !/^https?:\/\//i.test(page.trim())) continue;
    const key = keyword.toLowerCase().replace(/\s+/g, ' ').trim();
    const entry: CannibalEntry = {
      page: page.trim(),
      position: positionIdx !== -1 && cells[positionIdx] !== undefined ? parseNumber(cells[positionIdx]) || null : null,
      clicks: clicksIdx !== -1 ? parseNumber(cells[clicksIdx]) : 0,
      impressions: impressionsIdx !== -1 ? parseNumber(cells[impressionsIdx]) : 0,
    };
    const list = byKeyword.get(key) || [];
    list.push(entry);
    byKeyword.set(key, list);
  }

  if (byKeyword.size === 0) {
    throw new Error(
      'No usable rows found. Expected columns like: page, query, clicks, impressions, position (Search Console CSV format).'
    );
  }

  const groups: CannibalGroup[] = [];
  byKeyword.forEach((entries, keyword) => {
    const distinctPages = new Set(entries.map((e) => e.page.toLowerCase()));
    if (distinctPages.size < 2) return;
    const ranked = entries.filter((e) => e.position !== null);
    const inTop10 = ranked.filter((e) => (e.position as number) <= 10).length;
    const inTop20 = ranked.filter((e) => (e.position as number) <= 20).length;
    const withClicks = entries.filter((e) => e.clicks > 0).length;
    let severity: CannibalGroup['severity'] = 'low';
    if (inTop10 >= 2 || withClicks >= 2) severity = 'high';
    else if (inTop20 >= 2) severity = 'medium';
    groups.push({
      keyword,
      entries: entries.sort((a, b) => (a.position ?? 999) - (b.position ?? 999)),
      severity,
      totalImpressions: entries.reduce((s, e) => s + e.impressions, 0),
      totalClicks: entries.reduce((s, e) => s + e.clicks, 0),
    });
  });

  const rank = { high: 0, medium: 1, low: 2 };
  groups.sort((a, b) => rank[a.severity] - rank[b.severity] || b.totalImpressions - a.totalImpressions);
  return groups;
}

const severityStyles: Record<CannibalGroup['severity'], string> = {
  high: 'bg-terra-soft text-[#a04120]',
  medium: 'bg-oat text-stone',
  low: 'bg-sage-mist text-sage-deep',
};

export function KeywordCannibalizationChecker() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [groups, setGroups] = useState<CannibalGroup[] | null>(null);
  const [analyzedKeywords, setAnalyzedKeywords] = useState(0);

  const analyze = (raw: string) => {
    setError(null);
    try {
      const parsed = parseCsv(raw);
      const unique = new Set(
        raw
          .split(/\r?\n/)
          .slice(1)
          .map((l) => l.split(/[,;\t]/)[1]?.trim().toLowerCase())
          .filter(Boolean)
      );
      setAnalyzedKeywords(unique.size);
      setGroups(parsed);
    } catch (err) {
      setGroups(null);
      setError(err instanceof Error ? err.message : 'Could not parse this CSV.');
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setText(content);
      setSourceName(file.name);
      analyze(content);
    };
    reader.onerror = () => setError('Could not read this file. Try pasting the CSV instead.');
    reader.readAsText(file);
  };

  const summary = useMemo(() => {
    if (!groups) return null;
    const pages = new Set<string>();
    groups.forEach((g) => g.entries.forEach((e) => pages.add(e.page)));
    return { keywords: groups.length, pages: pages.size };
  }, [groups]);

  return (
    <div className="space-y-4">
      <div className="rounded-[1.25rem] bg-sage-mist border border-sage/15 px-4 py-3 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-sage-deep shrink-0 mt-0.5" />
        <p className="text-xs text-sage-deep font-semibold leading-relaxed">
          Your CSV never leaves your browser. The file is read locally on this device and analyzed in memory — nothing
          is uploaded to any server, and nothing is stored.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <FileUp className="w-3.5 h-3.5" />
          Upload CSV
        </button>
        <button
          type="button"
          onClick={() => {
            setText(SAMPLE_CSV);
            setSourceName('sample-data.csv');
            analyze(SAMPLE_CSV);
          }}
          className="px-5 py-2.5 rounded-full clay-btn-secondary text-forest text-xs font-semibold inline-flex items-center gap-2"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          Load Sample Data
        </button>
        {text && (
          <button
            type="button"
            onClick={() => {
              setText('');
              setGroups(null);
              setError(null);
              setSourceName('');
            }}
            className="px-5 py-2.5 rounded-full bg-terra-soft text-[#a04120] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
        {sourceName && (
          <span className="text-[11px] font-semibold text-stone bg-oat px-3 py-1.5 rounded-full">{sourceName}</span>
        )}
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.tsv,text/csv,text/tab-separated-values"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = '';
          }}
        />
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-stone mb-1">
          Or paste your CSV (expected columns: page, query, clicks, impressions, position)
        </label>
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="page,query,clicks,impressions,position&#10;https://yoursite.com/page-one,seo expert in delhi,45,1200,4.2"
          className="w-full px-4 py-3 rounded-[1.5rem] text-xs font-mono clay-input resize-none"
        />
        <button
          type="button"
          onClick={() => analyze(text)}
          disabled={!text.trim()}
          className="mt-2.5 px-6 py-2.5 rounded-full clay-btn-primary text-white text-sm font-semibold disabled:opacity-50"
        >
          Analyze CSV
        </button>
      </div>

      {error && (
        <p className="rounded-[1.25rem] bg-terra-soft text-[#a04120] text-xs font-semibold px-4 py-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </p>
      )}

      {groups && summary && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[1.25rem] bg-oat/60 border border-sage/10 px-3 py-3 text-center">
              <p className="font-display font-extrabold text-2xl text-sage">{analyzedKeywords}</p>
              <p className="text-[10px] font-semibold text-stone leading-tight mt-0.5">Keywords analyzed</p>
            </div>
            <div className="rounded-[1.25rem] bg-oat/60 border border-sage/10 px-3 py-3 text-center">
              <p className="font-display font-extrabold text-2xl text-terra">{summary.keywords}</p>
              <p className="text-[10px] font-semibold text-stone leading-tight mt-0.5">Cannibalized keywords</p>
            </div>
            <div className="rounded-[1.25rem] bg-oat/60 border border-sage/10 px-3 py-3 text-center">
              <p className="font-display font-extrabold text-2xl text-forest">{summary.pages}</p>
              <p className="text-[10px] font-semibold text-stone leading-tight mt-0.5">Pages affected</p>
            </div>
          </div>

          {summary.keywords === 0 ? (
            <p className="text-sm text-stone">
              No cannibalization found — every keyword maps to a single page in this export. Nice work.
            </p>
          ) : (
            <div className="space-y-3">
              {groups.map((group) => (
                <div key={group.keyword} className="rounded-[1.5rem] bg-oat/55 border border-sage/10 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-display font-bold text-sm text-forest">“{group.keyword}”</p>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${severityStyles[group.severity]}`}
                    >
                      {group.severity} conflict
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {group.entries.map((entry, idx) => (
                      <div
                        key={`${entry.page}-${idx}`}
                        className="grid grid-cols-2 sm:grid-cols-[1fr_auto_auto_auto] gap-2 items-center text-xs rounded-[1rem] bg-white/70 border border-sage/8 px-3 py-2"
                      >
                        <span className="text-[#1a0dab] truncate" title={entry.page}>
                          {entry.page}
                        </span>
                        <span className="text-stone">
                          pos <strong className="text-forest">{entry.position ?? '—'}</strong>
                        </span>
                        <span className="text-stone">
                          clicks <strong className="text-forest">{entry.clicks}</strong>
                        </span>
                        <span className="text-stone">
                          impr <strong className="text-forest">{entry.impressions}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-stone">
                    Fix idea: make one page the clear target (merge or 301-redirect the weaker duplicates into it), or
                    differentiate each page’s intent so they stop competing for the same query.
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}