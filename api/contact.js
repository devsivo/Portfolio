export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  try {
    const { name, email, subject, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const accessKey =
      process.env.VITE_WEB3FORMS_ACCESS_KEY ||
      process.env.WEB3FORMS_ACCESS_KEY ||
      '603b1bde-ad42-4b56-91c0-3f8d5f1d2b00';

    const subjectLine = subject?.trim() || `Portfolio Contact from ${String(name).trim()}`;

    // 1. Primary delivery: Web3Forms via server-to-server dispatch
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'Vercel-Serverless/1.0',
        },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          access_key: accessKey,
          name,
          email,
          replyto: email,
          subject: subjectLine,
          message,
          from_name: `${name} (via Sivodayan Portfolio)`,
        }),
      });

      const data = await response.json().catch(() => null);
      if (response.ok && data && data.success) {
        return res.status(200).json(data);
      }
      console.warn('Web3Forms returned non-success, trying server-side FormSubmit fallback:', data);
    } catch (w3Err) {
      console.warn('Web3Forms failed or timed out, trying FormSubmit fallback:', w3Err);
    }

    // 2. Secondary delivery: FormSubmit server-to-server gateway fallback
    try {
      const fsResponse = await fetch('https://formsubmit.co/ajax/sivodayan18@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Referer: 'https://sivodayan.devs.surf/',
          Origin: 'https://sivodayan.devs.surf',
          'User-Agent': 'Vercel-Serverless/1.0',
        },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          name,
          email,
          _subject: subjectLine,
          message,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const fsData = await fsResponse.json().catch(() => null);
      if (fsData && (fsData.success === 'true' || fsData.success === true)) {
        return res.status(200).json({
          success: true,
          message: 'Message delivered successfully via FormSubmit fallback!',
        });
      }
    } catch (fsErr) {
      console.warn('Server-side FormSubmit fallback also failed:', fsErr);
    }

    return res.status(502).json({
      success: false,
      message: 'Email gateways currently unavailable. Please try again or use direct email.',
    });
  } catch (error) {
    console.error('Error handling contact form submission:', error);
    return res.status(500).json({
      success: false,
      message: error?.message || 'Internal Server Error',
    });
  }
}
