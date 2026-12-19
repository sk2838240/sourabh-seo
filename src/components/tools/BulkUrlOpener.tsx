import { useMemo, useState } from 'react';
import { ExternalLink, Rocket, Trash2 } from 'lucide-react';

function parseUrls(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((token) => {
      const url = /^https?:\/\//i.test(token) ? token : `https://${token}`;
      const key = url.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(url);
      }
    });
  return out;
}

export function BulkUrlOpener() {
  const [text, setText] = useState('');
  const [delayMs, setDelayMs] = useState(500);
  const [opened, setOpened] = useState(0);
  const [running, setRunning] = useState(false);
  const [popupWarned, setPopupWarned] = useState(false);

  const urls = useMemo(() => parseUrls(text), [text]);

  const handleOpenAll = () => {
    if (urls.length === 0 || running) return;
    setRunning(true);
    setOpened(0);
    setPopupWarned(false);
    urls.forEach((url, i) => {
      window.setTimeout(() => {
        const win = window.open(url, '_blank');
        if (!win) setPopupWarned(true);
        setOpened((n) => n + 1);
        if (i === urls.length - 1) setRunning(false);
      }, i * delayMs);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-[11px] font-semibold text-stone mb-1">
          Paste your URLs (one per line, or separated by commas)
        </label>
        <textarea
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'https://example.com\nhttps://another-site.org/page\nyour-site.com/contact'}
          className="w-full px-4 py-3 rounded-[1.5rem] text-xs font-mono clay-input resize-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-[11px] font-semibold text-stone">Delay between tabs</label>
          <select
            value={delayMs}
            onChange={(e) => setDelayMs(Number(e.target.value))}
            className="px-3.5 py-2 rounded-full text-xs clay-input"
          >
            <option value={250}>0.25s</option>
            <option value={500}>0.5s</option>
            <option value={1000}>1s</option>
            <option value={2000}>2s</option>
          </select>
        </div>
        <button
          type="button"
          onClick={handleOpenAll}
          disabled={urls.length === 0 || running}
          className="px-6 py-2.5 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Rocket className="w-4 h-4" />
          {running ? `Opening ${opened} / ${urls.length}...` : 'Open All URLs'}
        </button>
        {text && (
          <button
            type="button"
            onClick={() => {
              setText('');
              setOpened(0);
            }}
            className="px-5 py-2.5 rounded-full clay-btn-secondary text-forest text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
        <span className="text-xs font-semibold text-sage-deep bg-sage-mist px-3 py-1.5 rounded-full">
          {urls.length} unique URL{urls.length === 1 ? '' : 's'} ready
        </span>
      </div>

      {popupWarned && (
        <p className="text-xs font-semibold text-[#a04120] bg-terra-soft rounded-[1.25rem] px-4 py-3">
          Your browser blocked some pop-ups. Allow pop-ups for this site, or use the clickable list below to open URLs
          individually.
        </p>
      )}

      {urls.length > 0 && (
        <div className="rounded-[1.5rem] bg-oat/55 border border-sage/12 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone mb-2">
            Parsed URLs (click to open individually)
          </p>
          <ul className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
            {urls.map((u, i) => (
              <li key={`${u}-${i}`} className="flex items-center gap-2 text-xs">
                <span className="text-stone/70 w-6 text-right shrink-0">{i + 1}.</span>
                <a
                  href={u}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1a0dab] hover:underline truncate inline-flex items-center gap-1"
                >
                  {u}
                  <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-[11px] text-stone">
        Everything runs in your browser and your URL list is never uploaded. If tabs do not open automatically, allow
        pop-ups for this site and try again.
      </p>
    </div>
  );
}