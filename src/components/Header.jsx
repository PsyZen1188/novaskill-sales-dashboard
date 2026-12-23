import { baseHeadcount, reserveHeadcount, shiftNeed } from '../calc.js';

/**
 * Липкая шапка: три ключевых числа всегда в поле зрения (раздел 4.4 ТЗ),
 * чтобы решение не терялось при прокрутке. Числа — из чистых функций расчёта.
 */
export default function Header() {
  const numbers = [
    { value: shiftNeed(), label: 'в смену' },
    { value: baseHeadcount(), label: 'база 5/2' },
    { value: reserveHeadcount(), label: 'резерв' },
  ];

  return (
    <header className="header">
      <div className="container header__inner">
        <div className="header__brand">
          <span className="header__logo">NovaSkill</span>
          <span className="header__tag">отчёт: свой отдел продаж</span>
        </div>
        <div className="header__nums" role="group" aria-label="Ключевые числа штата">
          {numbers.map((item) => (
            <div className="header__num" key={item.label}>
              <b className="tnum">{item.value}</b>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}