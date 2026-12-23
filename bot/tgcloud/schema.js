// schema.js — таблицы базы tgcloud (SQLite). Имена таблиц обнаруживаются по
// именованным экспортам; миграция применяется отдельно: npx tgcloud migrate.
import { table, integer, text, sql } from 'sdk/db';

export const emails = table('emails', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  chatId: integer('chat_id').notNull(),
  tgName: text('tg_name'),
  email: text('email').notNull(),
  // pending — ждёт записи в Google-таблицу, done — записано, failed — не дошли
  status: text('status').default('pending'),
  sheetRow: integer('sheet_row'),
  created: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});
