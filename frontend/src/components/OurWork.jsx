import flyerImg from '../assets/flyer.jpg';
import { WORK_CHIPS } from '../data/printData';

const CHIP_ICONS = {
  Stickers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <circle cx="7" cy="7" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  ),
  'Visiting cards': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <circle cx="8" cy="11" r="2" />
      <path d="M14 10h4M14 14h4" />
    </svg>
  ),
  'Wedding cards': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  ),
  'Bill books': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 2v20l3-2 3 2 3-2 3 2 4-2V2H4z" />
      <path d="M8 7h8M8 11h8M8 15h5" />
    </svg>
  ),
  Pamphlets: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <path d="M8 13h8M8 17h6" />
    </svg>
  ),
  'Banners & posters': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  ),
};

export default function OurWork() {
  return (
    <section className="work" id="work">
      <div className="wrap work-grid">
        <figure className="frame rv" style={{ margin: 0 }}>
          <span className="tape"></span>
          <div className="paper">
            <img
              src={flyerImg}
              alt="Printss4You flyer showing business cards, stickers, bill books, wedding cards, pamphlets and a banner"
              width={677}
              height={886}
            />
          </div>
        </figure>
        <div>
          <div className="rv">
            <span className="eyebrow">Our range</span>
            <h2 style={{ marginTop: '12px' }}>We deal in all types of printing work.</h2>
            <p className="lead" style={{ marginTop: '16px' }}>
              Whatever your business or occasion needs, there’s a good chance we already print it.
            </p>
          </div>
          <div className="chips rv" style={{ '--d': '.1s' }}>
            {WORK_CHIPS.map((chip) => (
              <span key={chip} className="chip">
                {CHIP_ICONS[chip]}
                {chip}
              </span>
            ))}
          </div>
          <div className="banner-art rv" style={{ '--d': '.2s' }}>
            <svg viewBox="0 0 360 130" role="img" aria-label="We design, we print, we deliver banner">
              <use href="#a-banner" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
