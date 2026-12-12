import { useEffect, useRef } from 'react';
import { useStorefront } from '../context/StorefrontContext';

export default function Services({ onPickProduct, onBrowseTemplates, reducedMotion }) {
  const { products, templates } = useStorefront();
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
  }, [reducedMotion, products]);

  return (
    <section className="services" id="services">
      <div className="wrap">
        <div className="sec-head">
          <div className="rv in" data-rv="in">
            <span className="eyebrow">What we print</span>
            <h2>One shop for every printing job.</h2>
          </div>
          <p className="lead rv in" data-rv="in" style={{ '--d': '.1s' }}>
            Pick a product to start your enquiry. Tell us what you need and we’ll take care of
            design, printing and delivery.
          </p>
        </div>
        <div className="cards">
          {products.map((service, idx) => {
            const tplCount = templates.filter((t) => t.productId === service.id).length;
            return (
            <article
              key={service.id || service.num}
              className={`card ${service.className || 'c1'} rv in tilt`}
              data-rv="in"
              style={service.delay ? { '--d': service.delay } : undefined}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
            >
              <span className="num">{service.num || String(idx + 1).padStart(2, '0')}</span>
              <div className="art">
                <svg
                  viewBox={service.viewBox || '0 0 150 150'}
                  style={service.svgWidth ? { width: service.svgWidth } : undefined}
                >
                  <use href={service.symbolId || '#a-sticker'} />
                </svg>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              {(service.startingPrice || service.moq || tplCount > 0) && (
                <div className="card-meta">
                  {service.startingPrice && <span>From {service.startingPrice}</span>}
                  {service.moq && <span>MOQ {service.moq}</span>}
                  {tplCount > 0 && <span>{tplCount} templates</span>}
                </div>
              )}
              <div className="card-actions">
                <button
                  className="go"
                  type="button"
                  data-pick={service.pickValue || service.title}
                  onClick={() => onPickProduct(service.pickValue || service.title)}
                >
                  Enquire <span>→</span>
                </button>
                {tplCount > 0 && onBrowseTemplates && (
                  <button
                    className="go-tpl"
                    type="button"
                    onClick={() => onBrowseTemplates(service.id)}
                  >
                    Templates ({tplCount})
                  </button>
                )}
              </div>
            </article>
            );
          })}
        </div>
        <p className="note-line rv in" data-rv="in">
          🧾 Need something else? We deal in all types of printing work — just ask.
        </p>
      </div>
    </section>
  );
}
