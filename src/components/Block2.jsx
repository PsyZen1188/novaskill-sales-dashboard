import { useState } from 'react';
import { Block, SegmentedToggle } from './ui.jsx';
import { dailyLoadByMonth } from '../calc.js';
import { timing } from '../data.js';

const periodOptions = [
  { value: 'june', label: 'Июнь' },
  { value: 'july', label: 'Июль' },
  { value: 'august', label: 'Август' },
];

/**
 * Блок 2. Поток и тайминг. Интерактив №1 — переключатель периода: меняет
 * ключевые показатели, подсветку графика и расчётную суточную нагрузку
 * (линейно от августовской базы). Вывод о штате зафиксирован по августу.
 */
export default function Block2() {
  const [period, setPeriod] = useState('august');
  const months = dailyLoadByMonth();
  const maxWarm = Math.max(...months.map((m) => m.warm));
  const selected = months.find((m) => m.id === period);

  return (
    <Block
      id="flow"
      eyebrow="02 · Поток и тайминг"
      title="Поток растёт и приходит вечером"
      lead="Тёплые контакты и горячие заявки месяц за месяцем; большая часть обращений — в вечернее окно."
    >
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <SegmentedToggle
          options={periodOptions}
          value={period}
          onChange={setPeriod}
          label="Период: месяц"
        />
      </div>

      <div className="flow__grid">
        <div className="flow__kpis">
          <div className="flow__kpi">
            <span className="flow__kpi-label">Тёплые контакты в день</span>
            <span className="flow__kpi-value tnum">{selected.warm}</span>
          </div>
          <div className="flow__kpi">
            <span className="flow__kpi-label">Горячие заявки в день</span>
            <span className="flow__kpi-value tnum">{selected.hot}</span>
          </div>
          <div className="flow__kpi">
            <span className="flow__kpi-label">Расчётная суточная нагрузка</span>
            <span className="flow__kpi-value tnum">
              {selected.load}
              <small> ч</small>
            </span>
          </div>
          <p className="flow__note">
            Вывод о штате зафиксирован по августу — текущему месяцу решения.
            В июне и июле потребность была ниже, тренд восходящий.
          </p>
        </div>

        <figure className="chart">
          <div
            className="chart__bars"
            role="img"
            aria-label={`Тёплые контакты в день: июнь ${months[0].warm}, июль ${months[1].warm}, август ${months[2].warm}`}
          >
            {months.map((m) => (
              <div
                className={`chart__bar${m.id === period ? ' is-active' : ''}`}
                key={m.id}
              >
                <div className="chart__bar-track">
                  <div
                    className="chart__bar-fill"
                    style={{ height: `${(m.warm / maxWarm) * 100}%` }}
                  >
                    <span className="chart__bar-value tnum">{m.warm}</span>
                  </div>
                </div>
                <span className="chart__bar-label">{m.label}</span>
              </div>
            ))}
          </div>
          <figcaption className="chart__caption">
            <b>{Math.round(timing.eveningShare * 100)} %</b> потока приходит с{' '}
            {timing.eveningWindow}; отдел работает 7 дней в неделю.
          </figcaption>
        </figure>
      </div>
    </Block>
  );
}