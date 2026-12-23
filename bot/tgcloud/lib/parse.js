// parse.js — чистые функции без sdk: можно тестировать офлайн (node --test).

// e-mail: локальная часть @ домен.ТLD (минимум одна точка, TLD из букв)
export const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;

export function extractEmail(text) {
  const m = String(text || '').match(EMAIL_RE);
  return m ? m[0] : null;
}

export function helpText() {
  return [
    'Я записываю e-mail в Google-таблицу задания.',
    'Просто пришли сообщение с адресом — например: ivan@example.ru',
    'Можно прислать несколько адресов — возьму первый из них.',
  ].join('\n');
}

export function okText(email, row) {
  return `Записал: ${email} → лист «Задача 2»${row ? `, строка ${row}` : ''}.`;
}

export function pendingText(email) {
  return `Принял: ${email}. Таблица временно недоступна — допишу автоматически.`;
}
