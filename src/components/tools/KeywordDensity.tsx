import { useMemo, useState } from 'react';

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const matches = w.match(/[aeiouy]+/g);
  let count = matches ? matches.length : 1;
  if (w.endsWith('e') && !w.endsWith('le')) count -= 1;
  return Math.max(1, count);
}

function fleschLabel(score: number): string {
  if (score >= 90) return 'Very easy';
  if (score >= 80) return 'Easy';
  if (score >= 70) return 'Fairly easy';
  if (score >= 60) return 'Standard (8th to 9th grade)';
  if (score >= 50) return 'Fairly difficult';
  if (score >= 30) return 'Difficult';
  return 'Very difficult';
}

export function KeywordDensity() {
  const [text, setText] = useState('');
  const [keyword, setKeyword] = useState('');

  const stats = useMemo(() => {
    const words = text.match(/[a-zA-Z0-9'-]+/g) || [];
    const totalWords = words.length;
    const sentences = text
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.split(/\s+/).length > 1);
    const totalSentences = Math.max(1, sentences.length);
    const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
    const kw = keyword.trim().toLowerCase();
    let occurrences = 0;
    if (kw) {
      const re = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      occurrences = (text.match(re) || []).length;
    }
    const kwWords = kw ? kw.split(/\s+/).length : 1;
    const density = totalWords > 0 ? ((occurrences * kwWords) / totalWords) * 100 : 0;
    const avgWordsPerSentence = totalWords / totalSentences;
    const flesch =
      totalWords > 0 ? 206.835 - 1.015 * avgWordsPerSentence - 84.6 * (syllables / totalWords) : 0;
    const longSentences = sentences.filter((s) => s.split(/\s+/).length > 25).length;
    return { totalWords, totalSentences, occurrences, density, avgWordsPerSentence, flesch, longSentences };
  }, [text, keyword]);

  const hasInput = text.trim().length > 0;
  const kw = keyword.trim();

  const suggestions: string[] = [];
  if (hasInput && kw) {
    if (stats.occurrences === 0) suggestions.push('Your focus keyword never appears in the text. Use it naturally in the first 100 words.');
    else if (stats.density < 0.5) suggestions.push('Keyword density is low. Mention the focus keyword a few more times, naturally.');
    else if (stats.density > 2.5) suggestions.push('Keyword density looks like stuffing. Remove repetitions and use synonyms instead.');
    else suggestions.push('Keyword density is in the healthy 0.5% to 2.5% range.');
  }
  if (hasInput) {
    if (stats.flesch < 40) suggestions.push('Reading level is hard. Break long sentences and swap complex words for simpler ones.');
    else if (stats.flesch > 85) suggestions.push('Reading level is very easy. Add a bit more depth for expert audiences.');
    if (stats.longSentences > 0)
      suggestions.push(`${stats.longSentences} sentence(s) exceed 25 words. Splitting them improves readability.`);
  }

  const tiles = [
    { label: 'Words', value: String(stats.totalWords) },
    { label: 'Sentences', value: String(stats.totalSentences) },
    { label: 'Avg words/sentence', value: hasInput ? stats.avgWordsPerSentence.toFixed(1) : '0' },
    { label: 'Keyword uses', value: hasInput && kw ? String(stats.occurrences) : '0' },
    { label: 'Density', value: hasInput && kw ? `${stats.density.toFixed(2)}%` : '0%' },
    { label: 'Flesch score', value: hasInput ? String(Math.round(stats.flesch)) : '0' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4">
        <div>
          <label className="block text-[11px] font-semibold text-stone mb-1">Focus keyword or phrase</label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. SEO expert in Delhi"
            className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
          />
          <p className="text-[11px] text-stone mt-2">
            Reading level: <span className="font-semibold text-forest">{hasInput ? fleschLabel(stats.flesch) : 'Type text to analyze'}</span>
          </p>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-stone mb-1">Article or page text</label>
          <textarea
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your article text here..."
            className="w-full px-4 py-3 rounded-[1.5rem] text-sm clay-input resize-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-[1.25rem] bg-oat/60 border border-sage/10 px-3 py-3 text-center">
            <p className="font-display font-bold text-lg text-forest">{t.value}</p>
            <p className="text-[10px] font-semibold text-stone leading-tight mt-0.5">{t.label}</p>
          </div>
        ))}
      </div>

      {suggestions.length > 0 && (
        <ul className="space-y-1.5">
          {suggestions.map((s) => (
            <li key={s} className="text-xs text-stone flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sage mt-1.5 shrink-0" />
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}