const REPO = 'sk2838240/sourabh-seo';
const DATA_PATH = 'src/data/defaultData.ts';
const BRANCH = 'main';

const REQUIRED_KEYS = [
  'hero',
  'about',
  'stats',
  'services',
  'packages',
  'blogs',
  'testimonials',
  'faqs',
  'contact',
  'seo',
  'popup',
  'nav',
  'footer',
  'copy',
  'redirects',
];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, message: 'Method not allowed.' });
    return;
  }

  const secret = req.headers['x-publish-secret'];
  if (!secret || secret !== process.env.PUBLISH_SECRET) {
    res.status(401).json({ ok: false, message: 'Invalid publish secret.' });
    return;
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    res.status(500).json({
      ok: false,
      message: 'GITHUB_TOKEN is not configured on the server. Add it in Vercel project settings.',
    });
    return;
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      res.status(400).json({ ok: false, message: 'Invalid JSON body.' });
      return;
    }
  }

  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.blogs)) {
    res.status(400).json({ ok: false, message: 'Invalid site data payload.' });
    return;
  }
  const missing = REQUIRED_KEYS.filter((key) => !(key in payload));
  if (missing.length > 0) {
    res.status(400).json({
      ok: false,
      message: `Invalid site data: missing ${missing.join(', ')}.`,
    });
    return;
  }

  const published = {
    ...payload,
    publishedAt: new Date().toISOString(),
  };

  const fileContent = [
    "import { SiteData } from '../types/site';",
    '',
    `export const DEFAULT_SITE_DATA: SiteData = ${JSON.stringify(published, null, 2)};`,
    '',
  ].join('\n');

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'sourabh-seo-admin-publish',
  };

  try {
    const metaRes = await fetch(
      `https://api.github.com/repos/${REPO}/contents/${DATA_PATH}?ref=${BRANCH}`,
      { headers }
    );
    if (!metaRes.ok) {
      res.status(502).json({
        ok: false,
        message: `Could not read the repo file (GitHub status ${metaRes.status}). Check the token permissions.`,
      });
      return;
    }
    const meta = await metaRes.json();

    const putRes = await fetch(`https://api.github.com/repos/${REPO}/contents/${DATA_PATH}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: `Publish site data from admin panel (${published.publishedAt})`,
        content: Buffer.from(fileContent, 'utf8').toString('base64'),
        sha: meta.sha,
        branch: BRANCH,
      }),
    });

    if (!putRes.ok) {
      const text = await putRes.text();
      res.status(502).json({
        ok: false,
        message: `GitHub commit failed (${putRes.status}): ${text.slice(0, 200)}`,
      });
      return;
    }

    res.status(200).json({
      ok: true,
      message: 'Published! Vercel is redeploying the live site now (about 1-2 minutes).',
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      message: err instanceof Error ? err.message : 'Publish failed.',
    });
  }
}