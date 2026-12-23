// Чистые функции расчёта — единственный источник чисел для блоков.
// Значения не зашиты в разметку, поэтому цифры не разъезжаются между экранами.
import { assumptions, flow, launch } from './data.js';

const {
  usefulHoursPerDay,
  usefulHoursPerShift,
  daysPerWeek,
  vacationShiftsPerYear,
  sickDaysPerYear,
  loadSwing,
} = assumptions;

const augustWarm = flow.find((m) => m.id === 'august').warm; // 176 — база отсчёта

// Потребность в людях в смене: 48 ч ÷ 7 ч ≈ 6,9 → 7 человек в смену в день.
export function shiftNeed() {
  return Math.ceil(usefulHoursPerDay / usefulHoursPerShift);
}

// Базовый штат при графике 5/2: 7 в смену × 7 дней = 49 смен/нед ÷ 5 = 9,8 → 10.
export function baseHeadcount() {
  return Math.ceil((shiftNeed() * daysPerWeek) / 5);
}

// Суммарная неявка (отпуска + болезни) в сменах за неделю на сотрудника:
// 20/52 + 7/52 = 27/52 ≈ 0,52 смены/нед.
export function absenceRate() {
  return (vacationShiftsPerYear + sickDaysPerYear) / 52;
}

// Эффективная явка: 5 − 0,52 ≈ 4,48 смены/нед.
export function effectiveShifts() {
  return 5 - absenceRate();
}

// Штат с резервом: 49 ÷ 4,48 ≈ 10,9 → 11, плюс запас на колебания нагрузки → 12.
export function reserveHeadcount() {
  const withAbsence = Math.ceil((shiftNeed() * daysPerWeek) / effectiveShifts());
  return withAbsence + 1; // резерв на постоянные колебания +5–10 %
}

// Нагрузка на одного человека при N менеджерах в смене: 48 ÷ N часов.
export function loadPerPerson(n) {
  return usefulHoursPerDay / n;
}

// Ёмкость смены при N менеджерах: 7 ч × N против потребности 48 ч.
export function capacity(n) {
  return usefulHoursPerShift * n;
}

// Статус смены: дефицит / баланс / резерв.
export function statusFor(n) {
  if (n <= 6) return 'deficit';
  if (n === 7) return 'balance';
  return 'surplus';
}

// Суточная нагрузка по месяцам, линейно от августовской базы: июнь ≈ 25 ч, июль ≈ 35 ч, август 48 ч.
export function dailyLoadByMonth() {
  return flow.map((m) => ({
    ...m,
    load: Math.round((usefulHoursPerDay * m.warm) / augustWarm),
  }));
}

// Дни запуска: переменный штат 16–27 в смену (пик 690 ≈ 3,9× к обычному дню).
export function launchShiftNeed() {
  const avg = Math.round((usefulHoursPerDay * launch.warmAvg) / augustWarm / usefulHoursPerShift);
  const peak = Math.round((usefulHoursPerDay * launch.warmPeak) / augustWarm / usefulHoursPerShift);
  return { avg, peak };
}

// Сколько людей в штате нужно при 5/2, чтобы держать `shifts` в смену каждый день.
// Для 27 в смену: 27 × 7 ÷ 5 ≈ 38 человек в штате.
export function staffForShiftsOn52(shifts) {
  return Math.ceil((shifts * daysPerWeek) / 5);
}

// Соотношение горячих и тёплых: доля горячих ≈ 10 % (18 ÷ 176), одно горячее на ~9,8 тёплых.
export function hotShare() {
  const august = flow.find((m) => m.id === 'august');
  return august.hot / august.warm; // ≈ 0,102
}