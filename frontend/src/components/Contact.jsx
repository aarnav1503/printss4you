import { useEffect, useMemo, useRef, useState } from 'react';
import { useStorefront } from '../context/StorefrontContext';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';

export default function Contact({
  contactRef,
  nameInputRef,
  selectedProduct,
  onProductChange,
  selectedTemplate,
  onClearTemplate,
  prefillMessage,
}) {
  const { settings, products } = useStorefront();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [qty, setQty] = useState('');
  const [msg, setMsg] = useState('');
  const [errors, setErrors] = useState({ name: '', phone: '', product: '', qty: '' });
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);
  const [lastEnquiry, setLastEnquiry] = useState('');
  const [copied, setCopied] = useState(false);

  const phoneInputRef = useRef(null);
  const prodSelectRef = useRef(null);
  const qtyInputRef = useRef(null);
  const copyTimerRef = useRef(null);

  const productOptions = useMemo(() => {
    const names = products.map((p) => p.pickValue || p.title).filter(Boolean);
    if (!names.includes('Something else')) names.push('Something else');
    return names;
  }, [products]);

  useEffect(() => {
    if (prefillMessage) {
      setMsg(prefillMessage);
    }
  }, [prefillMessage]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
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
    setSubmitError('');

    const ok = trimmedName.length >= 2 && phoneOk && !!selectedProduct && qtyOk;
    if (!ok) {
      setSubmittedEnquiry(null);
      if (nextErrors.name) nameInputRef.current?.focus();
      else if (nextErrors.phone) phoneInputRef.current?.focus();
      else if (nextErrors.product) prodSelectRef.current?.focus();
      else if (nextErrors.qty) qtyInputRef.current?.focus();
      return;
    }

    const summary =
      `Hi Printss4You, I’m ${trimmedName} (${cleanPhone}). I’d like a quote for: ${selectedProduct}` +
      (selectedTemplate?.name ? ` [Template: ${selectedTemplate.name}]` : '') +
      (trimmedQty ? ` — qty ${trimmedQty}` : '') +
      '.' +
      (trimmedMsg ? ` Details: ${trimmedMsg}` : '');

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          phone: cleanPhone,
          product: selectedProduct,
          qty: trimmedQty,
          message: trimmedMsg,
          templateId: selectedTemplate?.id || '',
          templateName: selectedTemplate?.name || '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit your enquiry. Please try again.');
        return;
      }

      setSubmittedEnquiry(data.enquiry);
      setLastEnquiry(summary);
      setName('');
      setPhone('');
      setQty('');
      setMsg('');
      onProductChange('');
      onClearTemplate?.();
    } catch {
      setSubmitError(
        `Unable to reach the server right now. Please call or WhatsApp ${settings.phoneDisplay}.`
      );
    } finally {
      setSubmitting(false);
    }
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

  const whatsappUrl = lastEnquiry
    ? `https://wa.me/${settings.whatsappNumber || '919821911674'}?text=${encodeURIComponent(
        `${lastEnquiry}${submittedEnquiry?.enquiryCode ? ` (Ref: ${submittedEnquiry.enquiryCode})` : ''}`
      )}`
    : '#';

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
            <a className="ph" href={settings.phoneHref}>
              {settings.phoneDisplay}
            </a>
            <p>Quality · Trust · Fast delivery</p>
            <div className="socials">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon size={20} />
                <span>@printss4you</span>
              </a>
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <YouTubeIcon size={22} />
                <span>@printss4you</span>
              </a>
            </div>
          </div>
          <ul className="perks">
            <li>
              <b>✓</b>Design, printing and delivery handled for you
            </li>
            <li>
              <b>✓</b>{settings.deliveryNote || 'Delivery available all over India'}
            </li>
            <li>
              <b>✓</b>Stickers to banners — one shop
            </li>
          </ul>
        </div>

        <form className="quote rv" id="quote" noValidate style={{ '--d': '.1s' }} onSubmit={handleSubmit}>
          <h3>Request a free quote</h3>
          <p className="quote-sub">
            Share your print details and we’ll get back to you quickly with pricing and proof options.
          </p>
          {selectedTemplate?.name && (
            <div className="selected-tpl-pill">
              <span>
                Selected template: <strong>{selectedTemplate.name}</strong>
              </span>
              <button
                type="button"
                onClick={onClearTemplate}
                aria-label="Remove selected template"
              >
                ✕
              </button>
            </div>
          )}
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
                {productOptions.map((opt) => (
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

          {submitError && (
            <div className="form-alert" role="alert">
              {submitError}
            </div>
          )}

          <div className="quote-actions">
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Sending enquiry…' : 'Send enquiry →'}
            </button>
            <a className="btn btn-ghost" href={settings.phoneHref}>
              Or call now
            </a>
          </div>
          <div
            className={`result${submittedEnquiry ? ' show' : ''}`}
            id="result"
            role="status"
            aria-live="polite"
          >
            <b>Enquiry received! ({submittedEnquiry?.enquiryCode})</b>{' '}
            <span id="rtext">
              {submittedEnquiry
                ? `Thank you, ${submittedEnquiry.name}. Our team has received your request for ${submittedEnquiry.product} and will reach out on ${submittedEnquiry.phone}.`
                : ''}
            </span>
            <div className="result-actions">
              <a
                className="btn btn-primary btn-sm"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Send on WhatsApp ↗
              </a>
              <button className="btn btn-ghost btn-sm" type="button" id="copy" onClick={handleCopy}>
                {copied ? 'Copied ✓' : 'Copy enquiry text'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
