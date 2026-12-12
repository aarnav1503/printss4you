import logoImg from '../assets/logo.png';
import { PHONE_DISPLAY, PHONE_HREF } from '../data/printData';

export default function Footer() {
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
              <a href="#services">Services</a>
              <a href="#why">Why us</a>
              <a href="#process">How it works</a>
              <a href="#work">Our work</a>
            </div>
            <div>
              <h4>Reach us</h4>
              <a href={PHONE_HREF}>📞 {PHONE_DISPLAY}</a>
              <a
                href="https://www.instagram.com/printss4you/"
                target="_blank"
                rel="noopener noreferrer"
              >
                📸 Instagram
              </a>
              <a
                href="https://www.youtube.com/@printss4you"
                target="_blank"
                rel="noopener noreferrer"
              >
                ▶️ YouTube
              </a>
            </div>
          </div>
          <div className="copy">
            <span>© Printss4You · Print your ideas</span>
            <span>Website preview — product details to be confirmed with the business.</span>
          </div>
        </div>
      </footer>

      <div className="callbar">
        <a className="c" href={PHONE_HREF}>
          📞 Call now
        </a>
        <a href="#book">Book now</a>
        <a href="#contact">Get a quote</a>
      </div>
    </>
  );
}
