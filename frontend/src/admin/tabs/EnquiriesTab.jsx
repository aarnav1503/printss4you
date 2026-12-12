import { useMemo, useState } from 'react';
import { apiRequest, formatShortDate, statusSlug } from '../api';

const STATUS_FILTERS = ['all', 'new', 'contacted', 'quoted', 'converted', 'archived'];

function buildWhatsAppHref(item) {
  const digits = String(item.phone || '').replace(/\D/g, '');
  const full = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hi ${item.name}, thanks for contacting Printss4You regarding ${item.product}${
    item.qty ? ` (Qty: ${item.qty})` : ''
  }. Ref: ${item.enquiryCode}.`;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

export default function EnquiriesTab({
  enquiries,
  onUpdated,
  onNotify,
  onOpenOrders,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState('');
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.product.toLowerCase().includes(q) ||
        (item.enquiryCode || '').toLowerCase().includes(q)
      );
    });
  }, [enquiries, filter, search]);

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    try {
      await apiRequest(`/api/enquiries/${id}`, {
        method: 'PATCH',
        body: { status },
      });
      await onUpdated();
      onNotify('ok', `Updated enquiry status to "${status}".`);
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setBusyId(editing.id);
    try {
      await apiRequest(`/api/enquiries/${editing.id}`, {
        method: 'PATCH',
        body: {
          status: editing.status,
          quotedAmount: editing.quotedAmount,
          notes: editing.notes,
        },
      });
      setEditing(null);
      await onUpdated();
      onNotify('ok', 'Saved enquiry quote & notes.');
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleConvert = async (item) => {
    setBusyId(item.id);
    try {
      const res = await apiRequest(`/api/enquiries/${item.id}/convert`, {
        method: 'POST',
        body: { amount: item.quotedAmount || '' },
      });
      await onUpdated();
      onNotify('ok', `Converted ${item.enquiryCode} into Order ${res.order.orderNumber}.`);
      onOpenOrders();
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete enquiry ${item.enquiryCode} from ${item.name}?`)) return;
    setBusyId(item.id);
    try {
      await apiRequest(`/api/enquiries/${item.id}`, { method: 'DELETE' });
      await onUpdated();
      onNotify('ok', `Deleted ${item.enquiryCode}.`);
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>Enquiries & Quote Inbox</h1>
          <p>Quote requests submitted from the storefront Contact form appear here live.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <input
            id="enq-search"
            name="enqSearch"
            type="search"
            placeholder="Search name, phone, product, ENQ…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search enquiries"
          />
        </div>
        <div className="pill-row" role="tablist" aria-label="Filter enquiries by status">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-pill${filter === st ? ' active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st === 'all' ? `All (${enquiries.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty">No enquiries match your current filter.</div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ref / Date</th>
                  <th>Customer</th>
                  <th>Product & Qty</th>
                  <th>Message & Notes</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="cell-ref">
                      <strong>{item.enquiryCode}</strong>
                      <div className="cell-sub">{formatShortDate(item.createdAt)}</div>
                    </td>
                    <td className="cell-customer">
                      <strong>{item.name}</strong>
                      <a className="phone-link" href={`tel:${item.phone}`}>
                        {item.phone}
                      </a>
                    </td>
                    <td className="cell-product">
                      <strong>{item.product}</strong>
                      <div className="cell-meta-row">
                        <span className="meta-pill">Qty {item.qty || '—'}</span>
                        {item.quotedAmount && (
                          <span className="meta-pill quote">{item.quotedAmount}</span>
                        )}
                        {item.templateName && (
                          <span className="status-badge st-contacted">{item.templateName}</span>
                        )}
                      </div>
                    </td>
                    <td className="cell-message">
                      <div>{item.message || '—'}</div>
                      {item.notes && <span className="note-pill">Note: {item.notes}</span>}
                    </td>
                    <td>
                      <select
                        id={`enq-row-status-${item.id}`}
                        name={`enqRowStatus-${item.id}`}
                        className={`status-select ${statusSlug(item.status)}`}
                        aria-label={`Status for ${item.enquiryCode}`}
                        value={item.status}
                        disabled={busyId === item.id}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      >
                        {STATUS_FILTERS.filter((s) => s !== 'all').map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="table-actions">
                        <a
                          className="btn-xs wa"
                          href={buildWhatsAppHref(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          className="btn-xs"
                          onClick={() => setEditing({ ...item })}
                        >
                          Notes
                        </button>
                        {item.status !== 'converted' && (
                          <button
                            type="button"
                            className="btn-xs primary"
                            disabled={busyId === item.id}
                            onClick={() => handleConvert(item)}
                          >
                            → Order
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-xs danger icon-only"
                          disabled={busyId === item.id}
                          onClick={() => handleDelete(item)}
                          title={`Delete ${item.enquiryCode}`}
                          aria-label={`Delete ${item.enquiryCode}`}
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

          {/* Mobile Cards */}
          <div className="admin-card-list">
            {filtered.map((item) => (
              <article key={item.id} className="admin-item-card">
                <div className="admin-item-top">
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {item.enquiryCode} · {formatShortDate(item.createdAt)}
                    </small>
                  </div>
                  <span className={`status-badge ${statusSlug(item.status)}`}>{item.status}</span>
                </div>

                <div className="admin-item-grid">
                  <div>
                    <small>Product</small>
                    <strong>{item.product}</strong>
                    {item.templateName && (
                      <small style={{ color: 'var(--blue)', textTransform: 'none' }}>
                        Template: {item.templateName}
                      </small>
                    )}
                  </div>
                  <div>
                    <small>Quantity / Quote</small>
                    <strong>
                      {item.qty || '—'} {item.quotedAmount ? `· ${item.quotedAmount}` : ''}
                    </strong>
                  </div>
                </div>

                {item.message && <div className="admin-item-msg">{item.message}</div>}

                <div className="admin-item-controls">
                  <select
                    id={`enq-card-status-${item.id}`}
                    name={`enqCardStatus-${item.id}`}
                    aria-label={`Status for ${item.enquiryCode}`}
                    value={item.status}
                    disabled={busyId === item.id}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                  >
                    {STATUS_FILTERS.filter((s) => s !== 'all').map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <div className="admin-item-actions">
                    <a className="btn-xs" href={`tel:${item.phone}`}>
                      📞 Call
                    </a>
                    <a
                      className="btn-xs wa"
                      href={buildWhatsAppHref(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      className="btn-xs"
                      onClick={() => setEditing({ ...item })}
                    >
                      Notes
                    </button>
                    {item.status !== 'converted' && (
                      <button
                        type="button"
                        className="btn-xs primary"
                        disabled={busyId === item.id}
                        onClick={() => handleConvert(item)}
                      >
                        Convert → Order
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-xs danger"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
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

      {editing && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <form className="admin-modal" onSubmit={handleSaveDetails}>
            <div className="admin-modal-head">
              <h2>Edit {editing.enquiryCode}</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setEditing(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="fgrid" style={{ marginTop: 0 }}>
              <div className="field">
                <label htmlFor="enq-status">Status</label>
                <select
                  id="enq-status"
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                >
                  {STATUS_FILTERS.filter((s) => s !== 'all').map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="enq-quote">Quoted amount</label>
                <input
                  id="enq-quote"
                  placeholder="e.g. ₹950"
                  value={editing.quotedAmount || ''}
                  onChange={(e) => setEditing({ ...editing, quotedAmount: e.target.value })}
                />
              </div>
              <div className="field full">
                <label htmlFor="enq-notes">Internal notes</label>
                <textarea
                  id="enq-notes"
                  placeholder="Paper GSM, proof status, follow-up notes…"
                  value={editing.notes || ''}
                  onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="quote-actions" style={{ marginTop: '18px' }}>
              <button type="submit" className="btn btn-primary" disabled={busyId === editing.id}>
                Save changes
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
