import { useState } from 'react';
import logoImg from '../assets/logo.png';
import { PHONE_DISPLAY, PHONE_HREF } from '../data/printData';

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#why', label: 'Why us' },
  { href: '#process', label: 'How it works' },
  { href: '#work', label: 'Our work' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar({ stuck }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleToggle = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleClose = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <div className="announce">
        🚚 <b>All-over-India delivery available</b>{' '}
        <span className="hs">
          &nbsp;·&nbsp; Call <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        </span>
      </div>

      <header className={`nav${stuck ? ' stuck' : ''}`} id="nav">
        <div className="wrap nav-in">
          <a className="brand" href="#top" aria-label="Printss4You home">
            <img src={logoImg} alt="Printss4You logo" />
          </a>
          <nav className={`links${menuOpen ? ' open' : ''}`} id="links" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={handleClose}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <a
              className="btn btn-book btn-sm"
              href={PHONE_HREF}
              aria-label={`Book now by calling ${PHONE_DISPLAY}`}
            >
              Book now
            </a>
            <a className="btn btn-primary btn-sm" href="#contact">
              Get a quote →
            </a>
          </div>
          <button
            className="burger"
            id="burger"
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={handleToggle}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>
    </>
  );
}
