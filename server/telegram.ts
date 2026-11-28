export interface TelegramSendResult {
  ok: boolean;
  description?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  htmlText: string
): Promise<TelegramSendResult> {
  const cleanToken = botToken.trim();
  const cleanChatId = chatId.trim();

  if (!cleanToken || !cleanChatId) {
    return { ok: false, description: 'Telegram Bot Token or Chat ID is missing.' };
  }

  if (!/^\d+:[A-Za-z0-9_-]{20,}$/.test(cleanToken)) {
    return { ok: false, description: 'Invalid Telegram Bot Token format.' };
  }

  try {
    const endpoint = `https://api.telegram.org/bot${cleanToken}/sendMessage`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: cleanChatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const data = (await response.json()) as { ok?: boolean; description?: string };
    if (!response.ok || !data.ok) {
      return {
        ok: false,
        description: data.description || `Telegram API responded with HTTP ${response.status}`,
      };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      description: error instanceof Error ? error.message : 'Network error connecting to Telegram API.',
    };
  }
}

export function formatContactNotificationHtml(payload: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  timestamp: string;
}): string {
  return [
    '<b>✨ YANGI MUROJAAT — JAVOHIR QOBILOV PORTFOLIO</b>',
    '',
    `<b>👤 Ism:</b> ${escapeHtml(payload.name)}`,
    `<b>✉️ Email:</b> ${escapeHtml(payload.email)}`,
    payload.phone ? `<b>📞 Telefon:</b> ${escapeHtml(payload.phone)}` : null,
    payload.subject ? `<b>📌 Mavzu:</b> ${escapeHtml(payload.subject)}` : null,
    '',
    `<b>💬 Xabar:</b>\n${escapeHtml(payload.message)}`,
    '',
    `<i>🕒 Vaqt: ${escapeHtml(payload.timestamp)}</i>`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}

export function formatTelegramTestHtml(): string {
  return [
    '<b>🟡 JQ DIGITAL ATELIER — TEST XABARI</b>',
    '',
    'Telegram Bot integratsiyasi muvaffaqiyatli ulandi.',
    'Yangi portfolio murojaatlari ushbu chatga real vaqtda yuboriladi.',
    '',
    `<i>🕒 ${new Date().toISOString()}</i>`,
  ].join('\n');
}
