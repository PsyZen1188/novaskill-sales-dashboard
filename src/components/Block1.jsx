import { baseHeadcount, reserveHeadcount, shiftNeed } from '../calc.js';
import { CountUp } from './ui.jsx';

/**
 * Блок 1. Вывод — «вывод сначала» (раздел 3.1, раздел 6 ТЗ).
 * Ответ одной строкой, три ключевых числа с единым фирменным движением
 * (счёт при первом показе) и кнопка интерактива №4 — прокрутка к блоку 6.
 */
export default function Block1() {
  const numbers = [
    { value: shiftNeed(), label: 'менеджера в смене в день' },
    { value: baseHeadcount(), label: 'база при графике 5/2' },
    { value: reserveHeadcount(), label: 'с резервом на неявки' },
  ];

  // Интерактив №4: плавная прокрутка к блоку 6; при prefers-reduced-motion —
  // мгновенный переход; фокус переходит к заголовку блока (доступность).
  const showRecommendation = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = document.getElementById('recommendation');
    section?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    const heading = document.getElementById('recommendation-title');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  };

  return (
    <section className="block hero" aria-labelledby="hero-answer">
      <div className="container">
        <p className="eyebrow rise">Вывод</p>
        <h1 className="hero__answer rise rise-1" id="hero-answer">
          <em>Да</em> — переходить на собственный отдел.
        </h1>

        <div className="hero__nums rise rise-2">
          {numbers.map((item) => (
            <div className="hero__num" key={item.label}>
              <span className="hero__num-value tnum">
                <CountUp value={item.value} />
              </span>
              <span className="hero__num-label">{item.label}</span>
            </div>
          ))}
        </div>

        <p className="hero__why rise rise-2">
          Поток растёт и приходит вечером; аутсорс отвечает медленно — медиана
          первого касания <strong>8 ч 40 мин</strong> — и не закрывает вечерний пик.
        </p>

        <button
          type="button"
          className="btn btn--primary rise rise-3"
          onClick={showRecommendation}
        >
          Показать рекомендацию
          <svg
            className="btn__arrow"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 5v14M6 13l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}