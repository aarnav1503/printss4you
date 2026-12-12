import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import { useStorefront } from '../context/StorefrontContext';

const ORDER_STAGES = [
  'Order Placed',
  'Design Confirmed',
  'Printing',
  'Packed',
  'Dispatched',
];

export default function TrackOrderPage() {
  const { settings } = useStorefront();
  const [searchParams, setSearchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(() => searchParams.get('order') || '');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookupOrder = async (code, last4 = '') => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError('Enter your Order ID (for example, P4Y-1001).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const qs = last4.trim() ? `?phoneLast4=${encodeURIComponent(last4.trim())}` : '';
      const res = await fetch(`/api/orders/track/${encodeURIComponent(trimmed)}${qs}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || 'Order not found.');
        return;
      }
      setOrder(data.order);
    } catch {
      setError('Unable to check order status right now. Please call or WhatsApp us.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialOrder = searchParams.get('order');
    if (initialOrder) {
      lookupOrder(initialOrder);
    }
    // Only auto-run on initial mount when ?order= is in URL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = orderNumber.trim().toUpperCase();
    if (cleaned) setSearchParams({ order: cleaned });
    lookupOrder(cleaned, phoneLast4);
  };

  const activeStageIndex = order ? ORDER_STAGES.indexOf(order.status) : -1;

  return (
    <div className="track-page">
      <header className="nav stuck">
        <div className="wrap nav-in">
          <Link className="brand" to="/" aria-label="Printss4You home">
            <img src={logoImg} alt="Printss4You logo" />
          </Link>
          <div className="nav-actions" style={{ display: 'flex' }}>
            <Link className="btn btn-ghost btn-sm" to="/">
              ← Storefront
            </Link>
          </div>
        </div>
      </header>

      <main className="wrap track-main">
        <div className="track-card">
          <span className="eyebrow">Live order status</span>
          <h1>Track your print order</h1>
          <p className="lead">
            Enter the Order ID shared on WhatsApp (e.g. <strong>P4Y-1001</strong>) to check your
            printing and dispatch progress.
          </p>

          <form className="track-form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="track-code">Order ID</label>
              <input
                id="track-code"
                placeholder="e.g. P4Y-1001"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="track-phone">Last 4 digits of phone (optional)</label>
              <input
                id="track-phone"
                inputMode="numeric"
                maxLength={4}
                placeholder="e.g. 1122"
                value={phoneLast4}
                onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Checking…' : 'Track order →'}
            </button>
          </form>

          {error && (
            <div className="track-error" role="alert">
              {error}
            </div>
          )}

          {order && (
            <div className="track-result">
              <div className="track-meta">
                <div>
                  <small>Order ID</small>
                  <strong>{order.orderNumber}</strong>
                </div>
                <div>
                  <small>Product</small>
                  <strong>
                    {order.product} ({order.quantity || '100'})
                  </strong>
                </div>
                {order.city && (
                  <div>
                    <small>Destination</small>
                    <strong>{order.city}</strong>
                  </div>
                )}
                {order.courierName && (
                  <div>
                    <small>Courier</small>
                    <strong>
                      {order.courierName}
                      {order.trackingNumber ? ` · ${order.trackingNumber}` : ''}
                    </strong>
                  </div>
                )}
              </div>

              <ol className="track-stages">
                {ORDER_STAGES.map((stage, idx) => {
                  const done = idx <= activeStageIndex;
                  const current = idx === activeStageIndex;
                  return (
                    <li
                      key={stage}
                      className={`track-stage${done ? ' done' : ''}${current ? ' current' : ''}`}
                    >
                      <span className="track-dot">{done ? '✓' : idx + 1}</span>
                      <span>{stage}</span>
                    </li>
                  );
                })}
              </ol>

              <p className="track-help">
                Need an update? Call <a href={settings.phoneHref}>{settings.phoneDisplay}</a> or
                message us on WhatsApp.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
