import { useEffect, useRef } from 'react';
import { SERVICES } from '../data/printData';

export default function Services({ onPickProduct, reducedMotion }) {
  const cardRefs = useRef([]);

  useEffect(() => {
    if (reducedMotion || !window.matchMedia('(pointer: fine)').matches) {
      return undefined;
    }

    const cleanups = [];
    cardRefs.current.forEach((card) => {
      if (!card) return;
      const handleMove = (e) => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-6px)`;
      };
      const handleLeave = () => {
        card.style.transform = '';
      };
      card.addEventListener('mousemove', handleMove);
      card.addEventListener('mouseleave', handleLeave);
      cleanups.push(() => {
        card.removeEventListener('mousemove', handleMove);
        card.removeEventListener('mouseleave', handleLeave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [reducedMotion]);

  return (
    <section className="services" id="services">
      <div className="wrap">
        <div className="sec-head">
          <div className="rv">
            <span className="eyebrow">What we print</span>
            <h2>One shop for every printing job.</h2>
          </div>
          <p className="lead rv" style={{ '--d': '.1s' }}>
            Pick a product to start your enquiry. Tell us what you need and we’ll take care of
            design, printing and delivery.
          </p>
        </div>
        <div className="cards">
          {SERVICES.map((service, idx) => (
            <article
              key={service.num}
              className={`card ${service.className} rv tilt`}
              style={service.delay ? { '--d': service.delay } : undefined}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
            >
              <span className="num">{service.num}</span>
              <div className="art">
                <svg
                  viewBox={service.viewBox}
                  style={service.svgWidth ? { width: service.svgWidth } : undefined}
                >
                  <use href={service.symbolId} />
                </svg>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <button
                className="go"
                type="button"
                data-pick={service.pickValue}
                onClick={() => onPickProduct(service.pickValue)}
              >
                Enquire <span>→</span>
              </button>
            </article>
          ))}
        </div>
        <p className="note-line rv">
          🧾 Need something else? We deal in all types of printing work — just ask.
        </p>
      </div>
    </section>
  );
}
