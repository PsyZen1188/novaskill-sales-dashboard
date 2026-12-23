/**
 * gsheets-bot.gs — ВЕСЬ БОТ ВНУТРИ GOOGLE-ТАБЛИЦЫ (Serverless у тебя в листе
 * ожидания, поэтому план Б: опрос Telegram каждые 60 секунд прямо из Apps
 * Script — серверы по-прежнему не нужны вообще).
 *
 * Установка (3 минуты):
 * 1. Создай Google-таблицу (название любое, например «LENIVINS.AI — ответы»).
 * 2. Расширения → Apps Script → вставить ВЕСЬ этот файл → сохранить (значок 💾).
 * 3. В списке функций сверху выбрать «setup» → Run (Запустить) → разрешить
 *    доступ (Review permissions → свой аккаунт → Advanced → Go to project).
 *    Это поставит ежеминутный триггер. Больше ничего настраивать не надо.
 * 4. Проверь: напиши боту @iloyou385bot текст с e-mail — в течение минуты
 *    появится строка в листе «Задача 2» (создаётся сам) и бот ответит.
 * 5. Доступ к таблице: «Общий доступ» → «Все, у кого есть ссылка» → «Просмотр».
 *
 * Если Google начнёт ругаться на квоты триггеров — поменяй everyMinutes(1)
 * на everyMinutes(5) в setup() (пересоздай триггер: Run setup ещё раз).
 */

const BOT_TOKEN = PropertiesService.getScriptProperties().getProperty('BOT_TOKEN'); // задаётся в File → Project properties → Script properties
const SHEET_NAME = 'Задача 2';
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;
const HELP = [
  'Я записываю e-mail в Google-таблицу задания.',
  'Просто пришли сообщение с адресом — например: ivan@example.ru',
  'Отвечу, когда строка появится в листе «Задача 2».',
].join('\n');

// Запустить один раз вручную: создаёт ежеминутный триггер.
function setup() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('poll').timeBased().everyMinutes(1).create();
}

function poll() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return; // прошлый цикл ещё идёт
  try {
    const props = PropertiesService.getScriptProperties();
    const offset = Number(props.getProperty('offset') || 0);
    const res = JSON.parse(
      UrlFetchApp.fetch(
        'https://api.telegram.org/bot' + BOT_TOKEN + '/getUpdates?offset=' + offset
      ).getContentText()
    );
    let maxId = offset;
    for (const upd of res.result || []) {
      maxId = Math.max(maxId, upd.update_id + 1);
      handle_(upd.message);
    }
    if (maxId > offset) props.setProperty('offset', String(maxId));
  } finally {
    lock.releaseLock();
  }
}

function handle_(m) {
  if (!m || !m.chat || m.chat.type !== 'private') return;
  const text = m.text || m.caption || '';
  const match = text.match(EMAIL_RE);
  const chatId = m.chat.id;
  if (!match) {
    send_(chatId, HELP);
    return;
  }
  const email = match[0];
  const sheet = ensureSheet_();
  const who = m.from ? (m.from.username || m.from.first_name || '') : '';
  sheet.appendRow([new Date(), email, String(chatId), String(who)]);
  send_(chatId, 'Записал: ' + email + ' → лист «Задача 2», строка ' + sheet.getLastRow() + '.');
}

function send_(chatId, text) {
  UrlFetchApp.fetch('https://api.telegram.org/bot' + BOT_TOKEN + '/sendMessage', {
    method: 'post',
    payload: { chat_id: chatId, text: text },
    muteHttpExceptions: true,
  });
}

function ensureSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Дата (UTC)', 'E-mail', 'Telegram ID', 'Telegram имя']);
    sh.setFrozenRows(1);
  }
  return sh;
}
