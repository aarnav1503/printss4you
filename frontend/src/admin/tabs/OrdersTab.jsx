import { useMemo, useState } from 'react';
import { apiRequest, formatShortDate, statusSlug } from '../api';

const ORDER_STAGES = [
  'Order Placed',
  'Design Confirmed',
  'Printing',
  'Packed',
  'Dispatched',
];

const EMPTY_ORDER = {
  customerName: '',
  customerPhone: '',
  city: '',
  product: 'Stickers',
  quantity: '100',
  finish: 'Standard',
  amount: '',
  status: 'Order Placed',
  courierName: '',
  trackingNumber: '',
  notes: '',
};

export default function OrdersTab({ orders, products, onUpdated, onNotify }) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [modalOrder, setModalOrder] = useState(null); // null | { mode: 'create'|'edit', data }
  const [busyId, setBusyId] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const productTitles = useMemo(() => {
    const names = products.map((p) => p.title || p.pickValue).filter(Boolean);
    return names.length > 0 ? names : ['Stickers', 'Visiting cards', 'Wedding cards', 'Bill books', 'Pamphlets', 'Banners & posters'];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (stageFilter !== 'all' && o.status !== stageFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.customerPhone || '').toLowerCase().includes(q) ||
        o.product.toLowerCase().includes(q) ||
        (o.city || '').toLowerCase().includes(q)
      );
    });
  }, [orders, stageFilter, search]);

  const handleStageChange = async (orderId, nextStatus) => {
    setBusyId(orderId);
    try {
      await apiRequest(`/api/orders/${orderId}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      await onUpdated();
      onNotify('ok', `Order updated to "${nextStatus}".`);
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!modalOrder) return;
    const { mode, data } = modalOrder;
    setBusyId(data.id || 'new');
    try {
      if (mode === 'create') {
        const res = await apiRequest('/api/orders', { method: 'POST', body: data });
        onNotify('ok', `Created order ${res.order.orderNumber}.`);
      } else {
        await apiRequest(`/api/orders/${data.id}`, { method: 'PATCH', body: data });
        onNotify('ok', `Saved order ${data.orderNumber}.`);
      }
      setModalOrder(null);
      await onUpdated();
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Delete order ${order.orderNumber} for ${order.customerName}?`)) return;
    setBusyId(order.id);
    try {
      await apiRequest(`/api/orders/${order.id}`, { method: 'DELETE' });
      await onUpdated();
      onNotify('ok', `Deleted ${order.orderNumber}.`);
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const copyTrackLink = (order) => {
    const url = `${window.location.origin}/track?order=${encodeURIComponent(order.orderNumber)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(''), 1600);
  };

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>Orders & Print Production</h1>
          <p>Move jobs from proof confirmation to printing, packing, and All-India dispatch.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            setModalOrder({
              mode: 'create',
              data: { ...EMPTY_ORDER, product: productTitles[0] || 'Stickers' },
            })
          }
        >
          + New order
        </button>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <input
            id="ord-search"
            name="ordSearch"
            type="search"
            placeholder="Search P4Y-..., customer, city…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search orders"
          />
        </div>
        <div className="pill-row" role="tablist" aria-label="Filter orders by stage">
          <button
            type="button"
            className={`filter-pill${stageFilter === 'all' ? ' active' : ''}`}
            onClick={() => setStageFilter('all')}
          >
            All ({orders.length})
          </button>
          {ORDER_STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              className={`filter-pill${stageFilter === stage ? ' active' : ''}`}
              onClick={() => setStageFilter(stage)}
            >
              {stage}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty">No orders match this filter yet.</div>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Print Job</th>
                  <th>Dispatch / Tracking</th>
                  <th>Stage</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td className="cell-ref">
                      <strong>{order.orderNumber}</strong>
                      <div className="cell-sub">{formatShortDate(order.createdAt)}</div>
                    </td>
                    <td className="cell-customer">
                      <strong>{order.customerName}</strong>
                      <div className="cell-sub">
                        {order.customerPhone || '—'}
                        {order.city ? ` · ${order.city}` : ''}
                      </div>
                    </td>
                    <td className="cell-product">
                      <strong>{order.product}</strong>
                      <div className="cell-meta-row">
                        <span className="meta-pill">Qty {order.quantity || '100'}</span>
                        <span className="meta-pill">{order.finish || 'Standard'}</span>
                        {order.amount && <span className="meta-pill quote">{order.amount}</span>}
                      </div>
                    </td>
                    <td>
                      <div>{order.courierName || 'Not assigned'}</div>
                      <div className="cell-sub">{order.trackingNumber || 'No tracking ID'}</div>
                    </td>
                    <td>
                      <select
                        id={`ord-row-status-${order.id}`}
                        name={`ordRowStatus-${order.id}`}
                        className={`status-select ${statusSlug(order.status)}`}
                        aria-label={`Stage for ${order.orderNumber}`}
                        value={order.status}
                        disabled={busyId === order.id}
                        onChange={(e) => handleStageChange(order.id, e.target.value)}
                      >
                        {ORDER_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn-xs"
                          onClick={() => setModalOrder({ mode: 'edit', data: { ...order } })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-xs"
                          onClick={() => copyTrackLink(order)}
                        >
                          {copiedId === order.id ? 'Copied ✓' : 'Track link'}
                        </button>
                        <button
                          type="button"
                          className="btn-xs danger icon-only"
                          disabled={busyId === order.id}
                          onClick={() => handleDelete(order)}
                          title={`Delete ${order.orderNumber}`}
                          aria-label={`Delete ${order.orderNumber}`}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-card-list">
            {filtered.map((order) => (
              <article key={order.id} className="admin-item-card">
                <div className="admin-item-top">
                  <div>
                    <strong>
                      {order.orderNumber} · {order.customerName}
                    </strong>
                    <small>
                      {order.city || order.customerPhone || 'Direct order'} ·{' '}
                      {formatShortDate(order.createdAt)}
                    </small>
                  </div>
                  <span className={`status-badge ${statusSlug(order.status)}`}>{order.status}</span>
                </div>

                <div className="admin-item-grid">
                  <div>
                    <small>Item</small>
                    <strong>
                      {order.product} ({order.quantity || '100'})
                    </strong>
                  </div>
                  <div>
                    <small>Amount / Finish</small>
                    <strong>
                      {order.amount || 'TBD'} · {order.finish || 'Standard'}
                    </strong>
                  </div>
                  {(order.courierName || order.trackingNumber) && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <small>Shipping</small>
                      <strong>
                        {order.courierName || 'Courier'}{' '}
                        {order.trackingNumber ? `· ${order.trackingNumber}` : ''}
                      </strong>
                    </div>
                  )}
                </div>

                <div className="admin-item-controls">
                  <select
                    id={`ord-card-status-${order.id}`}
                    name={`ordCardStatus-${order.id}`}
                    aria-label={`Stage for ${order.orderNumber}`}
                    value={order.status}
                    disabled={busyId === order.id}
                    onChange={(e) => handleStageChange(order.id, e.target.value)}
                  >
                    {ORDER_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <div className="admin-item-actions">
                    <button
                      type="button"
                      className="btn-xs primary"
                      onClick={() => setModalOrder({ mode: 'edit', data: { ...order } })}
                    >
                      Edit details
                    </button>
                    <button
                      type="button"
                      className="btn-xs"
                      onClick={() => copyTrackLink(order)}
                    >
                      {copiedId === order.id ? 'Copied ✓' : 'Copy track link'}
                    </button>
                    <button
                      type="button"
                      className="btn-xs danger"
                      disabled={busyId === order.id}
                      onClick={() => handleDelete(order)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {modalOrder && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <form className="admin-modal" onSubmit={handleSaveModal}>
            <div className="admin-modal-head">
              <h2>
                {modalOrder.mode === 'create'
                  ? 'Create Print Order'
                  : `Edit ${modalOrder.data.orderNumber}`}
              </h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModalOrder(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="fgrid" style={{ marginTop: 0 }}>
              <div className="field">
                <label htmlFor="ord-name">Customer name</label>
                <input
                  id="ord-name"
                  required
                  value={modalOrder.data.customerName}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, customerName: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="ord-phone">Phone / WhatsApp</label>
                <input
                  id="ord-phone"
                  value={modalOrder.data.customerPhone}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, customerPhone: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="ord-prod">Product</label>
                <select
                  id="ord-prod"
                  value={modalOrder.data.product}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, product: e.target.value },
                    })
                  }
                >
                  {productTitles.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                  {!productTitles.includes(modalOrder.data.product) && (
                    <option value={modalOrder.data.product}>{modalOrder.data.product}</option>
                  )}
                </select>
              </div>
              <div className="field">
                <label htmlFor="ord-qty">Quantity</label>
                <input
                  id="ord-qty"
                  value={modalOrder.data.quantity}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, quantity: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="ord-finish">Finish / Material</label>
                <input
                  id="ord-finish"
                  placeholder="e.g. 350 GSM Matte"
                  value={modalOrder.data.finish}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, finish: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="ord-amount">Amount</label>
                <input
                  id="ord-amount"
                  placeholder="e.g. ₹999"
                  value={modalOrder.data.amount}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, amount: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="ord-city">City / State</label>
                <input
                  id="ord-city"
                  placeholder="e.g. Delhi"
                  value={modalOrder.data.city}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, city: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="ord-status">Stage</label>
                <select
                  id="ord-status"
                  value={modalOrder.data.status}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, status: e.target.value },
                    })
                  }
                >
                  {ORDER_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="ord-courier">Courier name</label>
                <input
                  id="ord-courier"
                  placeholder="e.g. Delhivery"
                  value={modalOrder.data.courierName}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, courierName: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="ord-track">Tracking number</label>
                <input
                  id="ord-track"
                  placeholder="AWB / Tracking ID"
                  value={modalOrder.data.trackingNumber}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, trackingNumber: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field full">
                <label htmlFor="ord-notes">Production notes</label>
                <textarea
                  id="ord-notes"
                  value={modalOrder.data.notes}
                  onChange={(e) =>
                    setModalOrder({
                      ...modalOrder,
                      data: { ...modalOrder.data, notes: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="quote-actions" style={{ marginTop: '18px' }}>
              <button type="submit" className="btn btn-primary" disabled={Boolean(busyId)}>
                {modalOrder.mode === 'create' ? 'Create order' : 'Save order'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModalOrder(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
