import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROTATING_WORDS } from '../data/printData';
import { usePageTransition } from '../context/TransitionContext';

const HERO_MOCKUPS = [
  {
    className: 'item i-card',
    rot: '-8deg',
    enterDelay: '0.05s',
    viewBox: '0 0 240 140',
    symbolId: '#a-card',
  },
  {
    className: 'item i-card2',
    rot: '-3deg',
    delay: '-1.5s',
    enterDelay: '0.14s',
    viewBox: '0 0 240 140',
    symbolId: '#a-card2',
  },
  {
    className: 'item i-bill',
    rot: '9deg',
    delay: '-3s',
    enterDelay: '0.22s',
    viewBox: '0 0 200 240',
    symbolId: '#a-bill',
  },
  {
    className: 'item i-wed',
    rot: '-6deg',
    delay: '-2s',
    enterDelay: '0.3s',
    viewBox: '0 0 180 240',
    symbolId: '#a-wed',
  },
  {
    className: 'item i-stk',
    rot: '-12deg',
    delay: '-4s',
    enterDelay: '0.38s',
    viewBox: '0 0 150 150',
    symbolId: '#a-sticker',
  },
  {
    className: 'item i-pam',
    rot: '7deg',
    delay: '-1s',
    enterDelay: '0.46s',
    viewBox: '0 0 200 240',
    symbolId: '#a-pam',
  },
];

const TRUST_ITEMS = ['Quality printing', 'Proof before print', 'All-India delivery'];

export default function Hero({ reducedMotion }) {
  const { navigateWithTransition } = usePageTransition();
  const [wordIndex, setWordIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(-1);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const id = setInterval(() => {
      setWordIndex((current) => {
        setPrevIndex(current);
        return (current + 1) % ROTATING_WORDS.length;
      });
    }, 2200);
    return () => clearInterval(id);
  }, [reducedMotion]);

  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <h1 className="rv">
            Print your ideas,
            <span className="swap" id="swap" aria-live="polite">
              {ROTATING_WORDS.map((word, idx) => {
                const isActive = idx === wordIndex;
                const isLeaving = idx === prevIndex && idx !== wordIndex;
                let style;
                if (isActive) {
                  style = { transform: 'none', opacity: 1 };
                } else if (isLeaving) {
                  style = { transform: 'translateY(-110%)', opacity: 0 };
                } else {
                  style = {
                    transition: 'none',
                    transform: 'translateY(110%)',
                    opacity: 0,
                  };
                }
                return (
                  <span key={word} style={style}>
                    {word}
                  </span>
                );
              })}
            </span>
          </h1>
          <p className="lead rv" style={{ '--d': '.16s' }}>
            From visiting cards to wedding invitations, bill books to banners — Printss4You deals
            in all types of printing work, designed, printed and delivered for you.
          </p>
          <div className="cta rv" style={{ '--d': '.24s' }}>
            <a className="btn btn-primary" href="#contact">
              Get a free quote →
            </a>
            <Link
              className="btn btn-ghost"
              to="/book"
              onClick={(e) => {
                e.preventDefault();
                navigateWithTransition('/book');
              }}
            >
              Book now →
            </Link>
          </div>
          <div className="trust rv" style={{ '--d': '.32s' }}>
            {TRUST_ITEMS.map((label) => (
              <span key={label} className="trust-item">
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3.5 8.5l3 3 6-6.5" />
                </svg>
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="stage" id="stage" aria-hidden="true">
          <span className="blob b1"></span>
          <span className="blob b2"></span>
          <span className="blob b3"></span>
          <span className="blob b4"></span>

          {HERO_MOCKUPS.map((mockup) => (
            <div
              key={mockup.symbolId}
              className={mockup.className}
              style={{ '--enter-delay': mockup.enterDelay }}
            >
              <div
                className="fl"
                style={{
                  '--rot': mockup.rot,
                  ...(mockup.delay ? { animationDelay: mockup.delay } : {}),
                }}
              >
                <svg viewBox={mockup.viewBox}>
                  <use href={mockup.symbolId} />
                </svg>
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}
