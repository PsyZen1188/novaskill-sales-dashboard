// handlers/message.js — каждый входящий message: вынуть e-mail и записать.
import { api } from 'sdk';
import { extractEmail, helpText, okText, pendingText } from '../lib/parse.js';
import { intakeEmail } from '../lib/intake.js';

export default async function (message) {
  // работаем только в личных чатах — таблица задания, не групповой поток
  if (!message || message.chat?.type !== 'private') return;

  const text = message.text || message.caption || '';
  const email = extractEmail(text);
  if (!email) {
    await api.sendMessage({ chat_id: message.chat.id, text: helpText() });
    return;
  }

  const from = message.from || {};
  const res = await intakeEmail({
    chatId: message.chat.id,
    tgName: from.username || from.first_name || '',
    email,
  });
  await api.sendMessage({
    chat_id: message.chat.id,
    text: res.status === 'done' ? okText(email, res.row) : pendingText(email),
  });
}
