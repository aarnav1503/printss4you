import { useEffect, useRef, useState } from 'react';
import { PHONE_DISPLAY, PHONE_HREF, PRODUCT_OPTIONS } from '../data/printData';

export default function Contact({
  contactRef,
  nameInputRef,
  selectedProduct,
  onProductChange,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [qty, setQty] = useState('');
  const [msg, setMsg] = useState('');
  const [errors, setErrors] = useState({ name: '', phone: '', product: '', qty: '' });
  const [resultVisible, setResultVisible] = useState(false);
  const [lastEnquiry, setLastEnquiry] = useState('');
  const [copied, setCopied] = useState(false);

  const phoneInputRef = useRef(null);
  const prodSelectRef = useRef(null);
  const qtyInputRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const cleanPhone = phone.replace(/[\s-]/g, '');
    const trimmedQty = qty.trim();
    const trimmedMsg = msg.trim();

    const phoneOk = /^(\+?91)?[6-9]\d{9}$/.test(cleanPhone);
    const qtyOk = !trimmedQty || /^\d{1,7}$/.test(trimmedQty);

    const nextErrors = {
      name: trimmedName.length < 2 ? 'Please enter your name.' : '',
      phone: phoneOk ? '' : 'Enter a valid 10-digit mobile number.',
      product: selectedProduct ? '' : 'Please choose a product.',
      qty: qtyOk ? '' : 'Use numbers only.',
    };
    setErrors(nextErrors);

    const ok = trimmedName.length >= 2 && phoneOk && !!selectedProduct && qtyOk;
    if (!ok) {
      setResultVisible(false);
      if (nextErrors.name) nameInputRef.current?.focus();
      else if (nextErrors.phone) phoneInputRef.current?.focus();
      else if (nextErrors.product) prodSelectRef.current?.focus();
      else if (nextErrors.qty) qtyInputRef.current?.focus();
      return;
    }

    const summary =
      `Hi Printss4You, I’m ${trimmedName} (${cleanPhone}). I’d like a quote for: ${selectedProduct}` +
      (trimmedQty ? ` — qty ${trimmedQty}` : '') +
      '.' +
      (trimmedMsg ? ` Details: ${trimmedMsg}` : '');

    setLastEnquiry(summary);
    setResultVisible(true);
  };

  const handleCopy = () => {
    const markCopied = () => {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    };

    const fallback = () => {
      const t = document.createElement('textarea');
      t.value = lastEnquiry;
      document.body.appendChild(t);
      t.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback copy failure
      }
      document.body.removeChild(t);
      markCopied();
    };

    try {
      navigator.clipboard.writeText(lastEnquiry).then(markCopied, fallback);
    } catch {
      fallback();
    }
  };

  return (
    <section className="contact" id="contact" ref={contactRef}>
      <div className="wrap contact-grid">
        <div className="rv">
          <span className="eyebrow">Let’s get printing</span>
          <h2 style={{ margin: '12px 0 22px' }}>Tell us what you need.</h2>
          <div className="call-card">
            <span
              style={{
                fontWeight: 700,
                letterSpacing: '.1em',
                fontSize: '.8rem',
                color: '#CFCFEA',
                position: 'relative',
                zIndex: 1,
              }}
            >
              CALL US
            </span>
            <a className="ph" href={PHONE_HREF}>
              {PHONE_DISPLAY}
            </a>
            <p>Quality · Trust · Fast delivery</p>
            <div className="socials">
              <a
                href="https://www.instagram.com/printss4you/"
                target="_blank"
                rel="noopener noreferrer"
              >
                📸 @printss4you
              </a>
              <a
                href="https://www.youtube.com/@printss4you"
                target="_blank"
                rel="noopener noreferrer"
              >
                ▶️ @printss4you
              </a>
            </div>
          </div>
          <ul className="perks">
            <li>
              <b>✓</b>Design, printing and delivery handled for you
            </li>
            <li>
              <b>✓</b>Delivery available all over India
            </li>
            <li>
              <b>✓</b>Stickers to banners — one shop
            </li>
          </ul>
        </div>

        <form className="quote rv" id="quote" noValidate style={{ '--d': '.1s' }} onSubmit={handleSubmit}>
          <h3>Request a free quote</h3>
          <div className="demo-note">
            ℹ️{' '}
            <span>
              Website preview: this form checks your details but doesn’t send them yet. To place an
              order, please call us.
            </span>
          </div>
          <div className="fgrid">
            <div className={`field${errors.name ? ' bad' : ''}`}>
              <label htmlFor="f-name">Your name</label>
              <input
                ref={nameInputRef}
                id="f-name"
                name="name"
                autoComplete="name"
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <span className="err">{errors.name}</span>
            </div>
            <div className={`field${errors.phone ? ' bad' : ''}`}>
              <label htmlFor="f-phone">Phone number</label>
              <input
                ref={phoneInputRef}
                id="f-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <span className="err">{errors.phone}</span>
            </div>
            <div className={`field${errors.product ? ' bad' : ''}`}>
              <label htmlFor="f-prod">What do you need?</label>
              <select
                ref={prodSelectRef}
                id="f-prod"
                name="product"
                value={selectedProduct}
                onChange={(e) => onProductChange(e.target.value)}
              >
                <option value="">Choose a product</option>
                {PRODUCT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <span className="err">{errors.product}</span>
            </div>
            <div className={`field${errors.qty ? ' bad' : ''}`}>
              <label htmlFor="f-qty">Quantity (approx.)</label>
              <input
                ref={qtyInputRef}
                id="f-qty"
                name="qty"
                inputMode="numeric"
                placeholder="e.g. 500"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
              <span className="err">{errors.qty}</span>
            </div>
            <div className="field full">
              <label htmlFor="f-msg">Tell us about your idea</label>
              <textarea
                id="f-msg"
                name="msg"
                placeholder="Size, colours, text, event date, delivery city…"
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
              />
            </div>
          </div>
          <div style={{ marginTop: '22px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button className="btn btn-primary" type="submit">
              Check my enquiry →
            </button>
            <a className="btn btn-ghost" href={PHONE_HREF}>
              Or call now
            </a>
          </div>
          <div className={`result${resultVisible ? ' show' : ''}`} id="result" role="status" aria-live="polite">
            <b>Looks good!</b>{' '}
            <span id="rtext">
              {resultVisible
                ? `Your details are valid, but nothing has been sent yet. Please call ${PHONE_DISPLAY} and share this enquiry to place your order.`
                : ''}
            </span>
            <br />
            <button className="btn btn-ghost btn-sm" type="button" id="copy" onClick={handleCopy}>
              {copied ? 'Copied ✓' : 'Copy enquiry text'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
