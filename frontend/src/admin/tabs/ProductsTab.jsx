import { useState } from 'react';
import { apiRequest } from '../api';

const COLOR_OPTIONS = [
  { value: 'c1', label: 'Yellow' },
  { value: 'c2', label: 'Blue' },
  { value: 'c3', label: 'Magenta' },
  { value: 'c4', label: 'Green' },
  { value: 'c5', label: 'Orange' },
  { value: 'c6', label: 'Cyan' },
];

const SYMBOL_OPTIONS = [
  { value: '#a-sticker', label: 'Round Sticker', viewBox: '0 0 150 150' },
  { value: '#a-sticker2', label: 'Die-cut Sticker', viewBox: '0 0 150 150' },
  { value: '#a-card', label: 'Visiting Card', viewBox: '0 0 240 140' },
  { value: '#a-card2', label: 'Dark Card', viewBox: '0 0 240 140' },
  { value: '#a-wed', label: 'Wedding Invite', viewBox: '0 0 180 240' },
  { value: '#a-bill', label: 'Bill Book', viewBox: '0 0 200 240' },
  { value: '#a-pam', label: 'Pamphlet / Flyer', viewBox: '0 0 200 240' },
  { value: '#a-poster', label: 'Banner / Poster', viewBox: '0 0 150 210' },
];

const EMPTY_PRODUCT = {
  title: '',
  description: '',
  pickValue: '',
  startingPrice: '',
  moq: '',
  className: 'c1',
  symbolId: '#a-sticker',
  isActive: true,
  sortOrder: 7,
};

export default function ProductsTab({
  products,
  templates = [],
  onManageTemplates,
  onUpdated,
  onNotify,
}) {
  const [modal, setModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [busyId, setBusyId] = useState('');

  const handleToggleActive = async (prod) => {
    setBusyId(prod.id);
    try {
      await apiRequest(`/api/products/${prod.id}`, {
        method: 'PATCH',
        body: { isActive: prod.isActive === false },
      });
      await onUpdated();
      onNotify(
        'ok',
        `${prod.title} is now ${prod.isActive === false ? 'visible' : 'hidden'} on the storefront.`
      );
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!modal) return;
    const { mode, data } = modal;
    setBusyId(data.id || 'new');
    try {
      if (mode === 'create') {
        await apiRequest('/api/products', { method: 'POST', body: data });
        onNotify('ok', `Added "${data.title}" to storefront.`);
      } else {
        await apiRequest(`/api/products/${data.id}`, { method: 'PATCH', body: data });
        onNotify('ok', `Updated "${data.title}" on storefront.`);
      }
      setModal(null);
      await onUpdated();
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (prod) => {
    if (!window.confirm(`Delete "${prod.title}" from the catalog?`)) return;
    setBusyId(prod.id);
    try {
      await apiRequest(`/api/products/${prod.id}`, { method: 'DELETE' });
      await onUpdated();
      onNotify('ok', `Removed "${prod.title}".`);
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
          <h1>Products & Pricing Cards</h1>
          <p>Changes saved here update the Services section and Quote dropdown live.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            setModal({
              mode: 'create',
              data: { ...EMPTY_PRODUCT, sortOrder: products.length + 1 },
            })
          }
        >
          + Add service
        </button>
      </div>

      <div className="prod-admin-grid">
        {products.map((prod) => {
          const tplCount = templates.filter((t) => t.productId === prod.id).length;
          return (
          <article
            key={prod.id}
            className={`prod-admin-card ${prod.className || 'c1'}${
              prod.isActive === false ? ' inactive' : ''
            }`}
          >
            <div className="prod-admin-head">
              <div className="prod-admin-thumb">
                <svg viewBox={prod.viewBox || '0 0 150 150'}>
                  <use href={prod.symbolId || '#a-sticker'} />
                </svg>
              </div>
              <div>
                <h3>
                  {prod.num} · {prod.title}
                </h3>
                <small style={{ color: 'var(--ink-2)', fontWeight: 700 }}>
                  {prod.startingPrice ? `From ${prod.startingPrice}` : 'Quote pricing'}
                  {prod.moq ? ` · MOQ ${prod.moq}` : ''}
                </small>
              </div>
            </div>

            <p>{prod.description}</p>

            <div className="prod-admin-foot">
              <button
                type="button"
                className="btn-xs primary"
                onClick={() => setModal({ mode: 'edit', data: { ...prod } })}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn-xs"
                onClick={() => onManageTemplates?.(prod.id)}
              >
                Templates ({tplCount})
              </button>
              <button
                type="button"
                className="btn-xs"
                disabled={busyId === prod.id}
                onClick={() => handleToggleActive(prod)}
              >
                {prod.isActive === false ? 'Show on site' : 'Hide'}
              </button>
              <button
                type="button"
                className="btn-xs danger"
                disabled={busyId === prod.id}
                onClick={() => handleDelete(prod)}
              >
                Delete
              </button>
            </div>
          </article>
          );
        })}
      </div>

      {modal && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <form className="admin-modal" onSubmit={handleSave}>
            <div className="admin-modal-head">
              <h2>{modal.mode === 'create' ? 'Add Service Card' : `Edit ${modal.data.title}`}</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="fgrid" style={{ marginTop: 0 }}>
              <div className="field">
                <label htmlFor="prod-title">Title</label>
                <input
                  id="prod-title"
                  required
                  placeholder="e.g. Thank You Cards"
                  value={modal.data.title}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        title: e.target.value,
                        pickValue: modal.mode === 'create' ? e.target.value : modal.data.pickValue,
                      },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="prod-price">Starting price</label>
                <input
                  id="prod-price"
                  placeholder="e.g. ₹350"
                  value={modal.data.startingPrice || ''}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, startingPrice: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="prod-moq">Minimum order (MOQ)</label>
                <input
                  id="prod-moq"
                  placeholder="e.g. 100 pcs"
                  value={modal.data.moq || ''}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, moq: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="prod-order">Sort order</label>
                <input
                  id="prod-order"
                  type="number"
                  value={modal.data.sortOrder ?? 1}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, sortOrder: Number(e.target.value) },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="prod-color">Card color theme</label>
                <select
                  id="prod-color"
                  value={modal.data.className}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, className: e.target.value },
                    })
                  }
                >
                  {COLOR_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="prod-symbol">Artwork illustration</label>
                <select
                  id="prod-symbol"
                  value={modal.data.symbolId}
                  onChange={(e) => {
                    const found = SYMBOL_OPTIONS.find((s) => s.value === e.target.value);
                    setModal({
                      ...modal,
                      data: {
                        ...modal.data,
                        symbolId: e.target.value,
                        viewBox: found ? found.viewBox : modal.data.viewBox,
                      },
                    });
                  }}
                >
                  {SYMBOL_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label htmlFor="prod-desc">Description</label>
                <textarea
                  id="prod-desc"
                  required
                  value={modal.data.description}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, description: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="quote-actions" style={{ marginTop: '18px' }}>
              <button type="submit" className="btn btn-primary" disabled={Boolean(busyId)}>
                {modal.mode === 'create' ? 'Add service' : 'Save service'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
