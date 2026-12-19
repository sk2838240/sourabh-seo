export interface FormSubmitResult {
  ok: boolean;
  isPlaceholder: boolean;
  message: string;
}

export interface FormSubmitSubmission {
  form_url: string;
  form_data: Record<string, string>;
  submitted_at?: { date: string; timezone?: string };
}

export type LeadStatus = 'new' | 'contacted' | 'won';

const LEAD_STATUS_STORAGE = 'sourabh_seo_lead_status_v1';
const FORMSUBMIT_API_KEY_STORAGE = 'sourabh_seo_formsubmit_api_key';
const WEB3FORMS_KEY_STORAGE = 'sourabh_seo_web3forms_key';

export function getStoredWeb3FormsKey(): string {
  try {
    return localStorage.getItem(WEB3FORMS_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function storeWeb3FormsKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(WEB3FORMS_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(WEB3FORMS_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

async function postWeb3Forms(
  apiKey: string,
  subject: string,
  payload: Record<string, string>,
  timeoutMs = 10000
): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: apiKey.trim(),
        subject,
        ...payload,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const json = await res.json().catch(() => null);
    return Boolean(json && json.success);
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

export function getLeadStatuses(): Record<string, LeadStatus> {
  try {
    const raw = localStorage.getItem(LEAD_STATUS_STORAGE);
    return raw ? (JSON.parse(raw) as Record<string, LeadStatus>) : {};
  } catch {
    return {};
  }
}

export function setLeadStatus(key: string, status: LeadStatus): void {
  try {
    const all = getLeadStatuses();
    all[key] = status;
    localStorage.setItem(LEAD_STATUS_STORAGE, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

export function getStoredFormSubmitApiKey(): string {
  try {
    return localStorage.getItem(FORMSUBMIT_API_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function storeFormSubmitApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(FORMSUBMIT_API_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(FORMSUBMIT_API_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

export async function requestFormSubmitApiKey(email: string): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await fetch(`https://formsubmit.co/api/get-apikey/${encodeURIComponent(email.trim())}`);
    const json = await res.json().catch(() => null);
    if (res.ok && json && json.success) {
      return { ok: true, message: json.message || 'API key sent to your email. Paste it below.' };
    }
    return { ok: false, message: (json && json.message) || 'Could not request the API key right now.' };
  } catch {
    return { ok: false, message: 'Network error while requesting the API key.' };
  }
}

export async function fetchFormSubmitSubmissions(
  apiKey: string
): Promise<{ ok: boolean; submissions: FormSubmitSubmission[]; message?: string }> {
  try {
    const res = await fetch(`https://formsubmit.co/api/get-submissions/${encodeURIComponent(apiKey.trim())}`);
    const json = await res.json().catch(() => null);
    if (res.ok && json && json.success && Array.isArray(json.submissions)) {
      return { ok: true, submissions: json.submissions as FormSubmitSubmission[] };
    }
    return { ok: false, submissions: [], message: (json && json.message) || 'Could not load submissions.' };
  } catch {
    return {
      ok: false,
      submissions: [],
      message:
        'Network error. The FormSubmit API may be blocking requests from this browser. You can open the API URL directly in a new tab to verify the key works.',
    };
  }
}

export function isPlaceholderEmail(email: string): boolean {
  const lower = email.trim().toLowerCase();
  return (
    !lower ||
    lower.includes('example.com') ||
    lower.includes('your-email') ||
    lower.endsWith('.example')
  );
}

export async function submitToFormSubmit(
  formSubmitEmail: string,
  subject: string,
  payload: Record<string, string>
): Promise<FormSubmitResult> {
  if (isPlaceholderEmail(formSubmitEmail)) {
    // Wait briefly for smooth tactile UX, and honestly inform the owner to set their real email in Admin
    await new Promise((r) => setTimeout(r, 700));
    return {
      ok: true,
      isPlaceholder: true,
      message:
        'Demo mode: your details were captured! Add your real receiving email in the Admin Panel to get live email submissions.',
    };
  }

  // When configured, Web3Forms is the reliable primary path (fast API plus a
  // permanent submissions dashboard). FormSubmit remains the automatic backup.
  const web3Key = getStoredWeb3FormsKey();
  if (web3Key) {
    let sent = await postWeb3Forms(web3Key, subject, payload);
    if (!sent) {
      await new Promise((r) => setTimeout(r, 800));
      sent = await postWeb3Forms(web3Key, subject, payload);
    }
    if (sent) {
      return {
        ok: true,
        isPlaceholder: false,
        message: 'Sent successfully! Sourabh will get back to you shortly.',
      };
    }
  }

  const post = async (timeoutMs: number): Promise<Response> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(formSubmitEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          ...payload,
        }),
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timer);
    }
  };

  const fallbackMessage =
    'Could not send right now. Please try WhatsApp, Email, or LinkedIn directly. We saved your details locally.';

  try {
    let response = await post(15000);

    // A fast, definitive failure (rate limit or server error) is safe to retry once.
    if (!response.ok) {
      await new Promise((r) => setTimeout(r, 1000));
      response = await post(15000);
      if (!response.ok) {
        return {
          ok: false,
          isPlaceholder: false,
          message:
            'The email service rejected the submission. Please try WhatsApp, Email, or LinkedIn directly. We saved your details locally.',
        };
      }
    }

    return {
      ok: true,
      isPlaceholder: false,
      message: 'Sent successfully! Sourabh will get back to you shortly.',
    };
  } catch (err) {
    // A timeout is ambiguous (the lead may still have been delivered), so we do not
    // retry automatically to avoid sending duplicates.
    const timedOut = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      isPlaceholder: false,
      message: timedOut
        ? 'The email service is responding slowly right now. Please try again in a moment, or reach out on WhatsApp, Email, or LinkedIn. We saved your details locally.'
        : fallbackMessage,
    };
  }
}
