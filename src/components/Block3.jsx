import { useState } from 'react';
import { Block, SegmentedToggle } from './ui.jsx';
import { funnel } from '../data.js';

const branchOptions = [
  { value: 'warm', label: 'Тёплые контакты' },
  { value: 'hot', label: 'Горячие заявки' },
];

/**
 * Блок 3. Воронка. Интерактив №2 — переключатель ветки (тёплые / горячие).
 * Ветки не суммируются: горячие — квалифицированное подмножество тёплых,
 * это два взгляда на один поток (раздел 2.3 ТЗ).
 */
export default function Block3() {
  const [branch, setBranch] = useState('warm');
  const data = funnel[branch];

  return (
    <Block
      id="funnel"
      eyebrow="03 · Воронка"
      title="Горячая ветка конвертируется заметно лучше"
      lead="Две ветки одного потока: общий взгляд (тёплые контакты) и квалифицированный (горячие заявки)."
    >
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <SegmentedToggle
          options={branchOptions}
          value={branch}
          onChange={setBranch}
          label="Ветка воронки"
        />
      </div>

      <div className={`funnel${branch === 'hot' ? ' is-hot' : ''}`}>
        {data.stages.map((stage, index) => {
          const next = data.stages[index + 1];
          return (
            <div className="funnel__row" key={stage.name}>
              <div className="funnel__top">
                <span className="funnel__name">{stage.name}</span>
                <span className="funnel__value tnum">
                  {stage.value}
                  <small> из 100</small>
                </span>
              </div>
              <div className="funnel__track">
                <div
                  className="funnel__fill"
                  style={{ width: `${stage.value}%` }}
                />
              </div>
              {next && (
                <div className="funnel__step">
                  <span aria-hidden="true">↓</span> переход на следующий этап —{' '}
                  <b className="tnum">
                    {Math.round((next.value / stage.value) * 100)} %
                  </b>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="funnel__note">
        Горячие заявки — квалифицированное подмножество тёплых контактов, поэтому
        ветки не суммируются. В заказ переходят <b>61 из 100</b> горячих против{' '}
        <b>18 из 100</b> тёплых — разница видна сразу.
      </p>
    </Block>
  );
}