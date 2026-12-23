import { useState } from 'react';
import { Block } from './ui.jsx';
import {
  baseHeadcount,
  capacity,
  launchShiftNeed,
  loadPerPerson,
  reserveHeadcount,
  shiftNeed,
  statusFor,
} from '../calc.js';
import { assumptions } from '../data.js';

const STATUS = {
  deficit: { label: 'Дефицит', cls: 'chip--deficit', cap: 'is-deficit' },
  balance: { label: 'Баланс', cls: 'chip--balance', cap: 'is-balance' },
  surplus: { label: 'Резерв', cls: 'chip--surplus', cap: 'is-surplus' },
};

/**
 * Блок 5. Калькулятор штата — решение. Три числа с методикой и интерактив №3:
 * ползунок «менеджеров в смене» (4–14) пересчитывает нагрузку на человека
 * (48 ч ÷ N) и статус смены; рядом — шкала ёмкости против потребности 48 ч.
 */
export default function Block5() {
  const [managers, setManagers] = useState(shiftNeed()); // старт — 7 в смену
  const load = loadPerPerson(managers);
  const status = statusFor(managers);
  const cap = capacity(managers);
  const need = assumptions.usefulHoursPerDay; // 48 ч
  const launch = launchShiftNeed(); // { avg: 16, peak: 27 }
  const maxCap = capacity(14); // шкала до 7 × 14 = 98 ч

  const numbers = [
    {
      value: shiftNeed(),
      label: 'в смене в день',
      method: '48 ч ÷ 7 ч за смену ≈ 6,9 → 7',
    },
    {
      value: baseHeadcount(),
      label: 'база при 5/2',
      method: '49 смен в неделю ÷ 5 = 9,8 → 10',
    },
    {
      value: reserveHeadcount(),
      label: 'с резервом',
      method: '49 ÷ 4,48 ≈ 11 и запас на колебания → 12',
    },
  ];

  return (
    <Block
      id="calculator"
      eyebrow="05 · Калькулятор штата"
      title="Сколько нужно менеджеров в смене"
      lead="Три числа с методикой расчёта и возможность проверить вывод самому — ползунком."
    >
      <div className="calc__nums">
        {numbers.map((item) => (
          <div className="calc__num" key={item.label}>
            <div className="calc__num-value tnum">{item.value}</div>
            <div className="calc__num-label">{item.label}</div>
            <div className="calc__num-method">{item.method}</div>
          </div>
        ))}
      </div>

      <div className="calc__panel">
        <div className="calc__slider-head">
          <label className="calc__slider-label" htmlFor="managers-slider">
            Менеджеров в смене
          </label>
          <span className="calc__slider-value tnum" aria-hidden="true">
            {managers}
          </span>
        </div>
        <input
          id="managers-slider"
          className="slider"
          type="range"
          min="4"
          max="14"
          step="1"
          value={managers}
          onChange={(event) => setManagers(Number(event.target.value))}
          aria-valuetext={`${managers} менеджеров в смене, нагрузка ${load.toFixed(
            1,
          )} часа на человека, статус: ${STATUS[status].label.toLowerCase()}`}
        />
        <div className="slider__scale" aria-hidden="true">
          <span>4</span>
          <span>14</span>
        </div>

        <div className="calc__result">
          <div className="calc__load">
            <span className="calc__load-value tnum">
              {load.toFixed(1)}
              <small> ч/чел</small>
            </span>
            <span className="calc__load-label">
              нагрузка при {managers} в смене (48 ч ÷ {managers})
            </span>
          </div>

          <span className={`chip ${STATUS[status].cls}`}>
            {STATUS[status].label}
          </span>

          <div className="capacity">
            <div className="capacity__track">
              <div
                className={`capacity__fill ${STATUS[status].cap}`}
                style={{ width: `${Math.min((cap / maxCap) * 100, 100)}%` }}
              />
              <div
                className="capacity__marker"
                style={{ left: `${(need / maxCap) * 100}%` }}
                aria-hidden="true"
              />
            </div>
            <div className="capacity__labels">
              <span>
                Ёмкость 7 ч × {managers} = {cap} ч
              </span>
              <span>Потребность 48 ч</span>
            </div>
          </div>
        </div>

        <p className="calc__launch">
          Дни запуска — всплеск: нагрузка в <b>2,4–3,9 раза</b> выше обычного дня,
          нужно <b>{launch.avg}–{launch.peak} менеджеров</b> в смену. Постоянно
          держать столько ради двух дней нецелесообразно — закрывать переменным
          планом: сверхурочные, временные подрядчики, сдвиг смен.
        </p>
      </div>
    </Block>
  );
}