# NovaSkill — собственный отдел продаж (интерактивный отчёт)

Тестовое задание для LENIVINS.AI (AI Intern PM / Product Builder).

## Что здесь

- **Дашборд-лендинг** — `src/` (React + Vite). Один экран, 6 блоков, четыре
  интерактива: переключение месяца потока, ветка воронки (тёплые/горячие),
  ползунок «менеджеров в смене» с пересчётом нагрузки, переход к рекомендации.
  Опубликован: https://psyzen1188.github.io/novaskill-sales-dashboard/
- **Задача №2 — Telegram-бот сбора заявок**: `bot/`
  - `bot/sheet-apps-script.gs` — приёмник в Google Таблице (пишет в лист «Задача 2»);
  - `bot/cloudflare-worker.js` — webhook-ретранслятор (Telegram не принимает редиректы Apps Script);
  - `bot/tgcloud/` — каркас на Telegram Serverless (ждёт выхода из waitlist).
  Живой бот: @iloyou385bot
- **ТЗ и расчёты** — `TZ.md` (полное ТЗ в формате отчёта), `task-source.md`
  (исходные цифры), `docs/` — собранная для публикации версия лендинга.

## Запуск

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # dist/ → копируется в docs/ для Pages
```
