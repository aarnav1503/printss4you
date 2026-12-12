import { useState } from 'react';
import { BOOKING_FAQS, PRODUCT_NAMES } from '../../data/bookingData';
import { PHONE_DISPLAY, PHONE_HREF } from '../../data/printData';

export default function BookingExtras() {
  const [openFaq, setOpenFaq] = useState(0);

  // Bulk enquiry state
  const [bulk, setBulk] = useState({
    name: '',
    phone: '',
    product: PRODUCT_NAMES[0],
    qty: '5000',
    notes: '',
  });
  const [bulkErr, setBulkErr] = useState('');
  const [bulkPreview, setBulkPreview] = useState('');

  // Modification / cancellation state
  const [mod, setMod] = useState({
    ref: '',
    phone: '',
    action: 'Modify Booking',
    reason: '',
  });
  const [modErr, setModErr] = useState('');
  const [modPreview, setModPreview] = useState('');

  const handleBulkSubmit = (e) => {
    e.preventDefault();
    const cleanPhone = bulk.phone.replace(/[\s-]/g, '');
    if (bulk.name.trim().length < 2) {
      return setBulkErr('Please enter your name or company.');
    }
    if (!/^(\+?91)?[6-9]\d{9}$/.test(cleanPhone)) {
      return setBulkErr('Enter a valid 10-digit mobile number.');
    }
    if (!/^\d+$/.test(bulk.qty.trim()) || Number(bulk.qty) < 100) {
      return setBulkErr('Enter an approximate bulk quantity (100+).');
    }
    setBulkErr('');
    setBulkPreview(
      `Bulk Order Enquiry — Printss4You\nName: ${bulk.name.trim()} (${cleanPhone})\nProduct: ${bulk.product}\nEstimated Qty: ${Number(bulk.qty).toLocaleString('en-IN')}\nNotes: ${bulk.notes.trim() || 'None'}`
    );
  };

  const handleModSubmit = (e) => {
    e.preventDefault();
    const cleanPhone = mod.phone.replace(/[\s-]/g, '');
    if (mod.ref.trim().length < 4) {
      return setModErr('Enter your booking reference (e.g. P4U-1234).');
    }
    if (!/^(\+?91)?[6-9]\d{9}$/.test(cleanPhone)) {
      return setModErr('Enter the 10-digit mobile number used for the booking.');
    }
    if (mod.reason.trim().length < 5) {
      return setModErr('Please describe what you want to change or cancel.');
    }
    setModErr('');
    setModPreview(
      `${mod.action} Request — Printss4You\nRef: ${mod.ref.trim().toUpperCase()}\nMobile: ${cleanPhone}\nDetails: ${mod.reason.trim()}`
    );
  };

  return (
    <section className="bk-extras" aria-label="Additional booking tools and FAQs">
      <div className="bk-extras-grid">
        <form className="bk-panel" noValidate onSubmit={handleBulkSubmit}>
          <span className="eyebrow">High-volume printing</span>
          <h2>Bulk order enquiry</h2>
          <p className="bk-muted">
            Ordering 5,000+ units, corporate kits, or multi-city event prints? Request a custom bulk quote.
          </p>
          <div className="fgrid">
            <label className="field">
              Name / Company
              <input
                value={bulk.name}
                placeholder="e.g. Meera Traders"
                onChange={(e) => setBulk({ ...bulk, name: e.target.value })}
              />
            </label>
            <label className="field">
              Mobile number
              <input
                type="tel"
                value={bulk.phone}
                placeholder="10-digit mobile"
                onChange={(e) => setBulk({ ...bulk, phone: e.target.value })}
              />
            </label>
            <label className="field">
              Product
              <select
                value={bulk.product}
                onChange={(e) => setBulk({ ...bulk, product: e.target.value })}
              >
                {PRODUCT_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Approx. quantity
              <input
                inputMode="numeric"
                value={bulk.qty}
                onChange={(e) => setBulk({ ...bulk, qty: e.target.value })}
              />
            </label>
            <label className="field full">
              Requirement details
              <textarea
                placeholder="Sizes, paper weight, delivery cities, target date..."
                value={bulk.notes}
                onChange={(e) => setBulk({ ...bulk, notes: e.target.value })}
              />
            </label>
          </div>
          {bulkErr && <p className="err">{bulkErr}</p>}
          <div className="bk-extra-foot">
            <button type="submit" className="btn btn-primary btn-sm">
              Prepare bulk enquiry
            </button>
          </div>
          {bulkPreview && (
            <div className="bk-mini-done">
              <pre>{bulkPreview}</pre>
              <div className="bk-chips">
                <a
                  className="btn btn-primary btn-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://wa.me/919821911674?text=${encodeURIComponent(bulkPreview)}`}
                >
                  Send via WhatsApp
                </a>
                <a className="btn btn-ghost btn-sm" href={PHONE_HREF}>
                  Call {PHONE_DISPLAY}
                </a>
              </div>
            </div>
          )}
        </form>

        <form className="bk-panel" noValidate onSubmit={handleModSubmit}>
          <span className="eyebrow">Already booked?</span>
          <h2>Modify or cancel a booking</h2>
          <p className="bk-muted">
            Need to update quantity, swap a file, or cancel before press? Submit a request below.
          </p>
          <div className="fgrid">
            <label className="field">
              Booking reference
              <input
                value={mod.ref}
                placeholder="e.g. P4U-4821"
                onChange={(e) => setMod({ ...mod, ref: e.target.value })}
              />
            </label>
            <label className="field">
              Mobile number
              <input
                type="tel"
                value={mod.phone}
                placeholder="10-digit mobile"
                onChange={(e) => setMod({ ...mod, phone: e.target.value })}
              />
            </label>
            <label className="field full">
              Request type
              <select
                value={mod.action}
                onChange={(e) => setMod({ ...mod, action: e.target.value })}
              >
                <option value="Modify Booking">Modify Booking</option>
                <option value="Cancel Booking">Cancel Booking</option>
              </select>
            </label>
            <label className="field full">
              Changes or reason
              <textarea
                placeholder="Describe the updated specs, new delivery date, or cancellation reason..."
                value={mod.reason}
                onChange={(e) => setMod({ ...mod, reason: e.target.value })}
              />
            </label>
          </div>
          {modErr && <p className="err">{modErr}</p>}
          <div className="bk-extra-foot">
            <button type="submit" className="btn btn-ghost btn-sm">
              Prepare request
            </button>
          </div>
          {modPreview && (
            <div className="bk-mini-done">
              <pre>{modPreview}</pre>
              <div className="bk-chips">
                <a
                  className="btn btn-primary btn-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://wa.me/919821911674?text=${encodeURIComponent(modPreview)}`}
                >
                  Send via WhatsApp
                </a>
                <a className="btn btn-ghost btn-sm" href={PHONE_HREF}>
                  Call {PHONE_DISPLAY}
                </a>
              </div>
            </div>
          )}
        </form>
      </div>

      <section className="bk-panel bk-faq" aria-labelledby="bk-faq-h">
        <span className="eyebrow">Quick answers</span>
        <h2 id="bk-faq-h">Frequently asked questions</h2>
        <div className="bk-faq-list">
          {BOOKING_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className={`bk-faq-item${isOpen ? ' open' : ''}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && <p>{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </section>
  );
}
