/**
 * sheet-apps-script.gs — приёмник для воркера (webhook-вариант).
 *
 * Инструкция:
 * 1. Открыть таблицу задания → Расширения → Apps Script → вставить ВЕСЬ файл → сохранить.
 * 2. Deploy → New deployment → Type: Web app → Execute as: **Me** →
 *    Who has access: **Anyone** → Deploy → скопировать URL .../exec.
 * 3. Прислать мне этот URL — я впишу его в cloudflare-worker.js и подключу webhook.
 *
 * Ключ SECRET должен совпадать с SECRET в cloudflare-worker.js.
 * Лист «Задача 2» создаётся сам при первой строке.
 * updateId дедуплицирует повторные доставки Telegram (атрибуция повторов).
 */

const SHEET_NAME = 'Задача 2';
const SECRET = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET'); // замените на свой ключ и пропишите в Project properties

function doPost(e) {
  let data = null;
  try { data = JSON.parse(e.postData.contents); } catch (err) {}
  if (!data) return json_({ ok: false, error: 'bad json' });
  return handle_(data);
}

// doGet — основной путь для воркера: Apps Script /exec редиректит, а Cloudflare
// fetch теряет POST-тело на редиректе, поэтому параметры приезжают в query.
function doGet(e) {
  return handle_(e.parameter || {});
}

function handle_(data) {
  try {
    if (data.secret !== SECRET) return json_({ ok: false, error: 'bad secret' });

    // повторная доставка того же апдейта Telegram → уже записано, пропускаем
    const props = PropertiesService.getScriptProperties();
    if (data.updateId) {
      const key = 'upd:' + data.updateId;
      if (props.getProperty(key)) return json_({ ok: true, deduped: true });
      props.setProperty(key, '1');
    }

    const email = String(data.email || '').trim();
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(email)) {
      return json_({ ok: false, error: 'bad email' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(['Дата (UTC)', 'E-mail', 'Telegram ID', 'Telegram имя']);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), email, String(data.tgId || ''), String(data.tgName || '')]);
    return json_({ ok: true, row: sheet.getLastRow() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
