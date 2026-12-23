// intake.js — запись e-mail в Google-таблицу через веб-приложение Apps Script.
// Каждый принятый адрес сначала сохраняется в локальную таблицу emails
// (fallback-журнал), затем отправляется в таблицу задания; при неудаче —
// повтор фоновой задачей retryEmail.
import { db, fetch, tasks } from 'sdk';
import { eq } from 'sdk/db';
import { emails } from '../schema.js';
import { SHEET_WEB_APP_URL, SHARED_SECRET } from './config.js';

export async function postToSheet(row) {
  try {
    const res = await fetch(SHEET_WEB_APP_URL, {
      method: 'POST',
      body: fetch.body.json({
        secret: SHARED_SECRET,
        email: row.email,
        tgId: String(row.chatId),
        tgName: row.tgName || '',
      }),
    });
    if (!res.ok) {
      console.warn('sheet POST http', res.status, res.statusText);
      return null;
    }
    const data = await res.json();
    if (!data || data.ok !== true) {
      console.warn('sheet POST rejected', JSON.stringify(data));
      return null;
    }
    return { row: data.row ?? null };
  } catch (err) {
    console.error('sheet POST failed', err);
    return null;
  }
}

export async function markDone(id, sheetRow) {
  await db.update(emails).set({ status: 'done', sheetRow }).where(eq(emails.id, id)).run();
}

export async function markFailed(id) {
  await db.update(emails).set({ status: 'failed' }).where(eq(emails.id, id)).run();
}

export async function intakeEmail({ chatId, tgName, email }) {
  const [rec] = await db.insert(emails).values({ chatId, tgName, email }).returning().run();
  const ok = await postToSheet(rec);
  if (ok) {
    await markDone(rec.id, ok.row);
    return { status: 'done', id: rec.id, row: ok.row };
  }
  await tasks.enqueue('retryEmail', { id: rec.id, attempt: 1 }, { delay: 120 });
  return { status: 'pending', id: rec.id };
}
