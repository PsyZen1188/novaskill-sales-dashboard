import { Block } from './ui.jsx';
import { outsourcing, speed } from '../data.js';

/**
 * Блок 4. Текущий аутсорс — проблема. Два среза (скорость и загрузка) и вывод:
 * узкое место не в суммарных часах, а в покрытии по времени суток.
 */
export default function Block4() {
  const speedRows = [
    { k: 'Ответ за 15 минут', v: `${Math.round(speed.within15min * 100)} %` },
    { k: 'За 3 рабочих часа', v: `${Math.round(speed.within3h * 100)} %` },
    { k: 'Сначала отвечает только автоматика', v: `${Math.round(speed.botFirst * 100)} %` },
  ];

  const loadRows = [
    { k: 'В смене в среднем', v: outsourcing.onShift },
    { k: 'Звонков на менеджера в день', v: outsourcing.calls },
    { k: 'Сообщений на менеджера в день', v: outsourcing.messages },
    { k: 'Телефон (включая гудки), мин/день', v: outsourcing.phoneMinutes },
    { k: 'Учтённая активность, ч/менеджер/день', v: outsourcing.activityHours },
  ];

  return (
    <Block
      id="outsourcing"
      eyebrow="04 · Текущий аутсорс"
      title="Аутсорс занят, но медленный — и упёрся в предел"
      lead="Команда 12 человек, формально 9,2 в смене. Но человеческое касание вечером запаздывает."
    >
      <div className="outs__grid">
        <div>
          <p className="outs__group-title">Скорость обработки</p>
          <div className="outs__headline">
            <span className="outs__headline-value tnum">
              {speed.medianFirstContact}
            </span>
            <span className="outs__headline-label">
              медиана первого человеческого касания
            </span>
          </div>
          <ul className="outs__list">
            {speedRows.map((row) => (
              <li key={row.k}>
                <span className="k">{row.k}</span>
                <span className="v tnum">{row.v}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="outs__group-title">Загрузка на менеджера</p>
          <ul className="outs__list">
            {loadRows.map((row) => (
              <li key={row.k}>
                <span className="k">{row.k}</span>
                <span className="v tnum">{row.v}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="outs__insight">
        Узкое место — не суммарные часы, а <strong>покрытие по времени суток</strong>:
        9,2 × 6,2 ≈ 57 учтённых часов против 48 полезных, но смены не совмещены с
        вечерним окном 18:30–22:30, а 65 % сообщений сначала отвечает автоматика.
        Отсюда медиана первого касания 8 ч 40 мин.
      </p>
    </Block>
  );
}