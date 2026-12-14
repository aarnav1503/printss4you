import { Link, useLocation } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import { useStorefront } from '../context/StorefrontContext';
import { usePageTransition } from '../context/TransitionContext';
import { InstagramIcon, MailIcon, PhoneIcon, YouTubeIcon } from './SocialIcons';

export default function Footer() {
  const { settings } = useStorefront();
  const { navigateWithTransition } = usePageTransition();
  const location = useLocation();

  const handleBookClick = (e) => {
    e.preventDefault();
    if (location.pathname !== '/book') {
      navigateWithTransition('/book');
    }
  };

  return (
    <>
      <footer>
        <div className="wrap">
          <div className="foot">
            <div>
              <img src={logoImg} alt="Printss4You logo" />
              <p>
                We deal in all types of printing work. Quality, trust and fast delivery — all over
                India.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <a href="/#services">Services</a>
              <a href="/#templates">Templates</a>
              <a href="/#why">Why us</a>
              <a href="/#process">How it works</a>
              <a href="/#work">Our work</a>
              <Link to="/book" onClick={handleBookClick}>Book now</Link>
              <Link to="/track">Track order</Link>
              <Link to="/admin">Admin portal</Link>
            </div>
            <div>
              <h4>Reach us</h4>
              <a className="foot-social-link" href={settings.phoneHref}>
                <PhoneIcon size={17} />
                <span>{settings.phoneDisplay}</span>
              </a>
              {settings.email && (
                <a className="foot-social-link" href={`mailto:${settings.email}`}>
                  <MailIcon size={17} />
                  <span>{settings.email}</span>
                </a>
              )}
              <a
                className="foot-social-link"
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon size={17} />
                <span>Instagram</span>
              </a>
              <a
                className="foot-social-link"
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <YouTubeIcon size={19} />
                <span>YouTube</span>
              </a>
            </div>
          </div>
          <div className="copy">
            <span>© Printss4You · Print your ideas</span>
            <span>{settings.deliveryNote || 'All-over-India delivery available'}</span>
          </div>
          <div className="foot-credit">
            Designed with <span role="img" aria-label="love">❤️</span> by{' '}
            <a
              href="https://pocketsitestudio.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              PocketSite Studio
            </a>
          </div>
        </div>
      </footer>

      <div className="callbar">
        <a className="c" href={settings.phoneHref}>
          📞 Call now
        </a>
        <Link to="/book" onClick={handleBookClick}>Book now</Link>
        <a href="/#contact">Get a quote</a>
      </div>
    </>
  );
}
