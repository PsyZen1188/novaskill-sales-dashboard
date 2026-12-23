// config.js — точки настройки. Поменяй обе константы после деплоя Apps Script:
// 1) SHEET_WEB_APP_URL — URL веб-приложения Apps Script (Deploy → New deployment
//    → Web app, «Everyone», скопировать /exec-ссылку);
// 2) SHARED_SECRET — должен совпадать с SECRET в sheet-apps-script.gs.
export const SHEET_WEB_APP_URL = 'https://script.google.com/macros/s/REPLACE_ME/exec';
export const SHARED_SECRET = process.env.SHARED_SECRET || ''; // секретный ключ связки с Google-таблицей — задаётся окружением (tgcloud secrets) при деплое
