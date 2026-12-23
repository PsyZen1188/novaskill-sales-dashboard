import { useEffect, useState } from 'react';

/**
 * Системное предпочтение «меньше движения». Уважается повсюду:
 * при reduce счётчики и переходы muestran итог мгновенно, без анимации.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReduced(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Единое фирменное движение: плавный счёт числа от нуля к цели при первом
 * показе. Для скринридеров отдаётся настоящее значение (sr-only), анимация —
 * только визуальная. При prefers-reduced-motion — мгновенный итог.
 */
export function CountUp({ value, duration = 900, className }) {
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setDisplay(Math.round(value * eased));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration, reduced]);

  return (
    <span className={className}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

/**
 * Сегментированный переключатель (интерактивы №1 и №2). options — массив
 * { value, label }; активный пункт помечен aria-pressed и акцентом.
 */
export function SegmentedToggle({ options, value, onChange, label }) {
  return (
    <div className="toggle" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="toggle__btn"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Секция отчёта: якорь, надзаголовок, заголовок и лид. Заголовок связан с
 * секцией через aria-labelledby — семантика вместо набора div-ов.
 */
export function Block({ id, eyebrow, title, lead, children, className = '' }) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      className={`block ${className}`.trim()}
      aria-labelledby={titleId}
    >
      <div className="container">
        {(eyebrow || title || lead) && (
          <div className="block__head">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && (
              <h2 className="section-title" id={titleId}>
                {title}
              </h2>
            )}
            {lead && <p className="section-lead">{lead}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}