// Netlify Function (v2 Web Standard): POST /.netlify/functions/telegram-test
// Verifies authenticated Supabase admin JWT before triggering a Telegram test message.

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseServiceKey) {
    return Response.json({ error: 'Supabase environment variables are missing.' }, { status: 500 });
  }

  // Verify caller identity via Supabase Auth
  const token = authHeader.slice('Bearer '.length).trim();
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: supabaseServiceKey,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!userRes.ok) {
    return Response.json({ error: 'Invalid session token.' }, { status: 401 });
  }
  const user = (await userRes.json()) as { id?: string };
  if (!user.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Verify user is in admin_users table
  const adminRes = await fetch(
    `${supabaseUrl}/rest/v1/admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id`,
    {
      headers: {
        apikey: supabaseServiceKey,
        Authorization: `Bearer ${supabaseServiceKey}`,
      },
    }
  );
  const admins = (await adminRes.json()) as Array<{ user_id: string }>;
  if (!Array.isArray(admins) || admins.length === 0) {
    return Response.json({ error: 'Forbidden: Admin privileges required.' }, { status: 403 });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    return Response.json(
      { error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured on Netlify.' },
      { status: 400 }
    );
  }

  const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: '<b>🟡 JQ DIGITAL ATELIER — TEST XABARI</b>\n\nTelegram Bot muvaffaqiyatli ulandi.',
      parse_mode: 'HTML',
    }),
  });
  const tgData = (await tgRes.json()) as { ok?: boolean; description?: string };
  if (!tgRes.ok || !tgData.ok) {
    return Response.json({ ok: false, error: tgData.description || 'Telegram API error' }, { status: 400 });
  }

  return Response.json({ ok: true });
}
