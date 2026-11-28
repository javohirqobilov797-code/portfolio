// Netlify Function (v2 Web Standard): POST /.netlify/functions/contact
// Stores contact form submission in Supabase and dispatches formatted Telegram notification.

const rateWindow = new Map<string, { count: number; resetAt: number }>();

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cleanInput(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const clientIp = req.headers.get('x-nf-client-connection-ip') || 'unknown';
  const now = Date.now();
  const bucket = rateWindow.get(clientIp);
  if (!bucket || now > bucket.resetAt) {
    rateWindow.set(clientIp, { count: 1, resetAt: now + 10 * 60 * 1000 });
  } else if (bucket.count >= 5) {
    return Response.json({ error: 'Rate limit exceeded. Please try again shortly.' }, { status: 429 });
  } else {
    bucket.count += 1;
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const name = cleanInput(body.name, 120);
  const email = cleanInput(body.email, 160);
  const phone = cleanInput(body.phone, 40);
  const subject = cleanInput(body.subject, 160);
  const message = cleanInput(body.message, 4000);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
    return Response.json({ error: 'Please complete all required fields.' }, { status: 400 });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  let telegramSent = false;
  let telegramError: string | undefined;

  if (botToken && chatId) {
    const html = [
      '<b>✨ YANGI MUROJAAT — JAVOHIR QOBILOV PORTFOLIO</b>',
      '',
      `<b>👤 Ism:</b> ${escapeHtml(name)}`,
      `<b>✉️ Email:</b> ${escapeHtml(email)}`,
      phone ? `<b>📞 Telefon:</b> ${escapeHtml(phone)}` : null,
      subject ? `<b>📌 Mavzu:</b> ${escapeHtml(subject)}` : null,
      '',
      `<b>💬 Xabar:</b>\n${escapeHtml(message)}`,
      '',
      `<i>🕒 ${new Date().toISOString()}</i>`,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    try {
      const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: html,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      });
      const tgData = (await tgRes.json()) as { ok?: boolean; description?: string };
      telegramSent = Boolean(tgRes.ok && tgData.ok);
      if (!telegramSent) {
        telegramError = tgData.description || 'Telegram API error';
      }
    } catch (err) {
      telegramError = err instanceof Error ? err.message : 'Telegram request failed';
    }
  }

  if (supabaseUrl && supabaseServiceKey) {
    await fetch(`${supabaseUrl}/rest/v1/contact_submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseServiceKey,
        Authorization: `Bearer ${supabaseServiceKey}`,
      },
      body: JSON.stringify({
        name,
        email,
        phone,
        subject,
        message,
        status: 'unread',
        telegram_sent: telegramSent,
        telegram_error: telegramError ?? null,
      }),
    });
  }

  return Response.json({ ok: true, telegramSent }, { status: 201 });
}
