// tasks/retryEmail.js — повторная запись строки в таблицу. Задача запускается
// ровно один раз, поэтому при неудаче сама себя переочередывает (до 5 попыток).
import { db, tasks } from 'sdk';
import { eq } from 'sdk/db';
import { emails } from '../schema.js';
import { postToSheet, markDone, markFailed } from '../lib/intake.js';

const MAX_ATTEMPTS = 5;

export default async function (input) {
  const rec = await db.select().from(emails).where(eq(emails.id, input.id)).get();
  if (!rec || rec.status === 'done') return;

  const ok = await postToSheet(rec);
  if (ok) {
    await markDone(rec.id, ok.row);
    return;
  }

  const attempt = (input.attempt || 1) + 1;
  if (attempt <= MAX_ATTEMPTS) {
    await tasks.enqueue('retryEmail', { id: rec.id, attempt }, { delay: 300 });
  } else {
    await markFailed(rec.id);
    console.error('retryEmail: giving up on id', rec.id);
  }
}
