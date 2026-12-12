import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import { useStorefront } from '../context/StorefrontContext';
import { usePageTransition } from '../context/TransitionContext';

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#templates', label: 'Templates' },
  { href: '#why', label: 'Why us' },
  { href: '#process', label: 'How it works' },
  { href: '#work', label: 'Our work' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar({ stuck }) {
  const { settings } = useStorefront();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { navigateWithTransition } = usePageTransition();

  const handleToggle = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleClose = () => {
    setMenuOpen(false);
  };

  const handleBookClick = (e) => {
    e.preventDefault();
    handleClose();
    if (location.pathname !== '/book') {
      navigateWithTransition('/book');
    }
  };

  const handleHomeClick = (e) => {
    handleClose();
    if (location.pathname !== '/') {
      e.preventDefault();
      navigateWithTransition('/');
    }
  };

  const handleSectionClick = (e, hash) => {
    handleClose();
    if (location.pathname !== '/') {
      e.preventDefault();
      navigate(`/${hash}`);
    }
  };

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <>
      <div className="announce">
        🚚 <b>{settings.announcementText}</b>{' '}
        <span className="hs">
          &nbsp;·&nbsp; Call <a href={settings.phoneHref}>{settings.phoneDisplay}</a>
        </span>
      </div>

      <header ref={headerRef} className={`nav${stuck ? ' stuck' : ''}`} id="nav">
        <div className="wrap nav-in">
          <Link className="brand" to="/" aria-label="Printss4You home" onClick={handleHomeClick}>
            <img src={logoImg} alt="Printss4You logo" />
          </Link>
          <nav className={`links${menuOpen ? ' open' : ''}`} id="links" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={(e) => handleSectionClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
            <Link className="mobile-extra-link" to="/book" onClick={handleBookClick}>
              Book now
            </Link>
            <Link className="mobile-extra-link" to="/track" onClick={handleClose}>
              Track order
            </Link>
            <div className="mobile-drawer-actions">
              <Link className="btn btn-book btn-sm" to="/book" onClick={handleBookClick}>
                Book now
              </Link>
              <a
                className="btn btn-primary btn-sm"
                href="/#contact"
                onClick={(e) => handleSectionClick(e, '#contact')}
              >
                Get a quote →
              </a>
            </div>
          </nav>
          <div className="nav-actions">
            <Link className="btn btn-book btn-sm" to="/book" onClick={handleBookClick}>
              Book now
            </Link>
            <a
              className="btn btn-primary btn-sm"
              href="/#contact"
              onClick={(e) => handleSectionClick(e, '#contact')}
            >
              Get a quote →
            </a>
          </div>
          <button
            className="burger"
            id="burger"
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="links"
            onClick={handleToggle}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>
    </>
  );
}
