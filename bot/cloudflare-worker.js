/**
 * cloudflare-worker.js — webhook-ретранслятор Telegram → Google-таблица.
 * Вставить в дашборде Cloudflare (Workers & Pages → Create Worker → Deploy),
 * предварительно вписав APPS_URL (ссылка /exec из Apps Script).
 *
  * Поток: Telegram шлёт update на воркер (у него нет редиректов — webhook
  * принимается), воркер вытаскивает e-mail, POSTит его в Apps Script (тот пишет
  * строку в лист), и сам быстро отвечает пользователю через Bot API.
 * При сбое таблицы воркер отдаёт 502 — Telegram сам повторит доставку.
 */

const APPS_URL = 'https://script.google.com/macros/s/AKfycbyCGd5EAUVrOYsxoNwmlD9hXFFYkWPxnIgQSdyD2C1-8N-LV91Vkzs2eoK-xVp9XtXf/exec'; // ← вставь /exec
const SECRET = env.SHEET_SHARED_SECRET; // секретный ключ связки (тот же, что в Apps Script и в setWebhook), задаётся переменной
// BOT_TOKEN не храним в открытом репо: задаётся переменной окружения
// (на Cloudflare: Settings → Variables) или заменяется при деплое.
const BOT_TOKEN = env.BOT_TOKEN; // secret

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;
const HELP = [
  'Я записываю e-mail в Google-таблицу задания.',
  'Просто пришли сообщение с адресом — например: ivan@example.ru',
].join('\n');

export default {
  async fetch(request) {
    if (request.method !== 'POST') return text('ok', 200);

    // проверка, что апдейт действительно от Telegram (secret_token в setWebhook)
    if (request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== SECRET) {
      return text('forbidden', 403);
    }

    const upd = await request.json();
    const m = upd.message;
    if (!m || !m.chat || m.chat.type !== 'private') return json({ ok: true });

    const textBody = m.text || m.caption || '';
    const match = textBody.match(EMAIL_RE);
    if (!match) {
      await tg('sendMessage', { chat_id: m.chat.id, text: HELP });
      return json({ ok: true });
    }

    const email = match[0];
    // GET с параметрами: Apps Script /exec редиректит, а fetch теряет POST-тело
    // на редиректе — query-параметры доезжают надёжно (doGet в Apps Script).
    const q = new URLSearchParams({
      secret: SECRET,
      updateId: String(upd.update_id), // защита от дублей при повторной доставке
      email,
      tgId: String(m.chat.id),
      tgName: m.from ? (m.from.username || m.from.first_name || '') : '',
    });
    const res = await fetch(`${APPS_URL}?${q}`, { method: 'GET' });

    if (!res.ok) {
      // таблица недоступна — отдаём не-2xx, Telegram повторит доставку сам
      return text('sheet unreachable', 502);
    }
    const data = await res.json().catch(() => ({}));

    if (data.ok && !data.deduped) {
      await tg('sendMessage', {
        chat_id: m.chat.id,
        text: `Записал: ${email} → лист «Задача 2», строка ${data.row}.`,
      });
    } else if (!data.ok) {
      await tg('sendMessage', {
        chat_id: m.chat.id,
        text: `Принял: ${email}. Запись не удалась — Telegram повторит попытку.`,
      });
      return text('sheet rejected', 502);
    }
    return json({ ok: true });
  },
};

async function tg(method, payload) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json().catch(() => ({}));
}

function json(obj) {
  return new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } });
}
function text(t, status) {
  return new Response(t, { status });
}
