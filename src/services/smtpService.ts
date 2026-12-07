/** Contact form delivery client with ordered serverless and third-party API fallbacks. */

export interface ContactMessagePayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface SmtpSendResult {
  success: boolean;
  provider: 'emailjs' | 'web3forms' | 'custom-smtp' | 'shipmyform' | 'formsubmit';
  message: string;
  activationNeeded?: boolean;
}

const RECIPIENT_EMAIL = 'sivodayan18@gmail.com';
const PRODUCTION_API_URL = 'https://sivodayan.devs.surf/api/contact';

export function getMailtoFallbackUrl(payload: ContactMessagePayload): string {
  const { name, email, subject, message } = payload;
  const subjectLine = subject?.trim() || `Portfolio Contact from ${name.trim()}`;
  return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(
    `Hi Sivodayan,\n\n${message}\n\n---\nFrom: ${name}\nEmail: ${email}`
  )}`;
}

/** Sends a contact payload through the fallback chain until a provider accepts it. */
export async function sendContactMessage(payload: ContactMessagePayload): Promise<SmtpSendResult> {
  const { name, email, subject, message } = payload;
  const subjectLine = subject?.trim() || `Portfolio Contact from ${name.trim()}`;

  const emailJsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const emailJsTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const emailJsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const web3FormsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '603b1bde-ad42-4b56-91c0-3f8d5f1d2b00';
  const customSmtpEndpoint = import.meta.env.VITE_SMTP_API_ENDPOINT;

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        name,
        email,
        subject: subjectLine,
        message,
      }),
    });

    if (response.ok) {
      const data = await response.json().catch(() => null);
      if (data && data.success) {
        return {
          success: true,
          provider: 'web3forms',
          message: 'Message delivered directly to my inbox!',
        };
      }
    }
  } catch (err) {
    console.warn('/api/contact endpoint unavailable, trying secondary fallbacks:', err);
  }

  // Allow local previews and forks to reach the CORS-enabled production handler
  if (typeof window !== 'undefined' && !window.location.origin.includes('sivodayan.devs.surf')) {
    try {
      const response = await fetch(PRODUCTION_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          name,
          email,
          subject: subjectLine,
          message,
        }),
      });

      if (response.ok) {
        const data = await response.json().catch(() => null);
        if (data && data.success) {
          return {
            success: true,
            provider: 'web3forms',
            message: 'Message delivered directly to my inbox!',
          };
        }
      }
    } catch (err) {
      console.warn('Production serverless fallback failed, attempting direct gateways:', err);
    }
  }

  if (emailJsServiceId && emailJsTemplateId && emailJsPublicKey) {
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(4000),
        body: JSON.stringify({
          service_id: emailJsServiceId,
          template_id: emailJsTemplateId,
          user_id: emailJsPublicKey,
          template_params: {
            from_name: name,
            from_email: email,
            reply_to: email,
            subject: subjectLine,
            message: message,
            to_email: RECIPIENT_EMAIL,
          },
        }),
      });

      if (response.ok) {
        return {
          success: true,
          provider: 'emailjs',
          message: 'Message delivered via EmailJS SMTP service.',
        };
      }
    } catch (err) {
      console.warn('EmailJS SMTP dispatch failed, attempting next provider:', err);
    }
  }

  if (customSmtpEndpoint) {
    try {
      const response = await fetch(customSmtpEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(4000),
        body: JSON.stringify({
          name,
          email,
          subject: subjectLine,
          message,
          to: RECIPIENT_EMAIL,
        }),
      });

      if (response.ok) {
        return {
          success: true,
          provider: 'custom-smtp',
          message: 'Message delivered via Custom SMTP API.',
        };
      }
    } catch (err) {
      console.warn('Custom SMTP endpoint failed, attempting next provider:', err);
    }
  }

  // Client-side fallbacks when serverless gateways are unreachable
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(7000),
      body: JSON.stringify({
        name,
        email,
        _subject: subjectLine,
        message,
        _template: 'table',
        _captcha: 'false',
      }),
    });

    const data = await response.json().catch(() => null);

    if (data && (data.success === 'true' || data.success === true)) {
      return {
        success: true,
        provider: 'formsubmit',
        message: 'Message delivered directly to my inbox!',
        activationNeeded: false,
      };
    }
  } catch (err: any) {
    console.warn('FormSubmit direct gateway failed:', err);
  }

  if (web3FormsKey) {
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(4000),
        body: JSON.stringify({
          access_key: web3FormsKey,
          name,
          email,
          replyto: email,
          subject: subjectLine,
          message,
          from_name: `${name} (via Sivodayan Portfolio)`,
        }),
      });

      const result = await response.json().catch(() => null);
      if (result && result.success) {
        return {
          success: true,
          provider: 'web3forms',
          message: 'Message delivered via Web3Forms gateway.',
        };
      }
    } catch (err) {
      console.warn('Direct Web3Forms dispatch failed:', err);
    }
  }

  throw new Error('Connection timed out. Please check your network or click "Open in Mail App" to send directly.');
}
