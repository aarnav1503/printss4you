import { useMemo, useState } from 'react';
import TemplatePreview from '../../components/TemplatePreview';
import { apiRequest } from '../api';

const LAYOUT_OPTIONS = [
  { value: 'corner-accent', label: 'Corner Accent' },
  { value: 'left-ribbon', label: 'Left Stripe' },
  { value: 'classic-frame', label: 'Classic Border Frame' },
  { value: 'round-seal', label: 'Round Sticker Seal' },
  { value: 'bold-full', label: 'Full Solid Color' },
  { value: 'sheet-grid', label: 'Bill Book / Invoice Grid' },
  { value: 'poster-split', label: 'Bold Banner / Flyer Split' },
];

const COLOR_PRESETS = [
  { label: 'CMYK Pop', bgColor: '#FFFFFF', accentColor: '#E6177F', textColor: '#16163A' },
  { label: 'Midnight Gold', bgColor: '#16163A', accentColor: '#FFC21A', textColor: '#FFFFFF' },
  { label: 'Royal Maroon', bgColor: '#6D102A', accentColor: '#F3C65F', textColor: '#FFF7E6' },
  { label: 'Kraft Warm', bgColor: '#F5E6CC', accentColor: '#6D4322', textColor: '#2D1A0B' },
  { label: 'Cyan Clean', bgColor: '#F8FBFF', accentColor: '#12A4DC', textColor: '#16163A' },
  { label: 'Blush Pastel', bgColor: '#FFF4F6', accentColor: '#D6457A', textColor: '#3A1828' },
];

function createEmptyTemplate(productId) {
  return {
    productId: productId || '',
    name: '',
    badge: '',
    layout: 'corner-accent',
    bgColor: '#FFFFFF',
    accentColor: '#E6177F',
    textColor: '#16163A',
    sampleTitle: 'Your Brand Name',
    sampleSubtitle: 'Custom designed & printed for you',
    sampleFooter: '98219 11674 · All-India Delivery',
    imageUrl: '',
    imageData: '',
    isActive: true,
    sortOrder: 1,
  };
}

export default function TemplatesTab({
  templates,
  products,
  selectedProductFilter,
  onSelectProductFilter,
  onUpdated,
  onNotify,
}) {
  const [modal, setModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [busyId, setBusyId] = useState('');

  const productMap = useMemo(() => {
    const map = new Map();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    if (!selectedProductFilter || selectedProductFilter === 'all') return templates;
    return templates.filter((t) => t.productId === selectedProductFilter);
  }, [templates, selectedProductFilter]);

  const openCreateModal = () => {
    const defaultProductId =
      selectedProductFilter && selectedProductFilter !== 'all'
        ? selectedProductFilter
        : products[0]?.id || '';
    const prod = productMap.get(defaultProductId);
    const tpl = createEmptyTemplate(defaultProductId);
    if (prod?.id?.includes('sticker')) tpl.layout = 'round-seal';
    else if (prod?.id?.includes('wedding')) tpl.layout = 'classic-frame';
    else if (prod?.id?.includes('bill')) tpl.layout = 'sheet-grid';
    else if (prod?.id?.includes('banner') || prod?.id?.includes('pamphlet')) tpl.layout = 'poster-split';
    setModal({ mode: 'create', data: tpl });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      onNotify('err', 'Please choose an image smaller than 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setModal((prev) =>
          prev
            ? {
                ...prev,
                data: {
                  ...prev.data,
                  imageData: reader.result,
                  imageUrl: reader.result,
                },
              }
            : null
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!modal) return;
    const { mode, data } = modal;
    setBusyId(data.id || 'new');
    try {
      const payload = { ...data };
      if (!payload.imageData) delete payload.imageData;

      if (mode === 'create') {
        await apiRequest('/api/templates', { method: 'POST', body: payload });
        onNotify('ok', `Added template "${data.name}" to storefront.`);
      } else {
        await apiRequest(`/api/templates/${data.id}`, { method: 'PATCH', body: payload });
        onNotify('ok', `Updated template "${data.name}".`);
      }
      setModal(null);
      await onUpdated();
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleToggleActive = async (tpl) => {
    setBusyId(tpl.id);
    try {
      await apiRequest(`/api/templates/${tpl.id}`, {
        method: 'PATCH',
        body: { isActive: tpl.isActive === false },
      });
      await onUpdated();
      onNotify(
        'ok',
        `"${tpl.name}" is now ${tpl.isActive === false ? 'visible' : 'hidden'} on storefront.`
      );
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (tpl) => {
    if (!window.confirm(`Delete template "${tpl.name}"?`)) return;
    setBusyId(tpl.id);
    try {
      await apiRequest(`/api/templates/${tpl.id}`, { method: 'DELETE' });
      await onUpdated();
      onNotify('ok', `Deleted template "${tpl.name}".`);
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setBusyId('');
    }
  };

  const previewProduct = modal ? productMap.get(modal.data.productId) : null;

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>Product & Card Templates</h1>
          <p>
            Add distinct templates for Stickers, Visiting Cards, Wedding Cards, Bill Books,
            Pamphlets, and Banners.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openCreateModal}>
          + Add template
        </button>
      </div>

      <div className="admin-toolbar">
        <div className="pill-row" role="tablist" aria-label="Filter templates by product">
          <button
            type="button"
            className={`filter-pill${selectedProductFilter === 'all' ? ' active' : ''}`}
            onClick={() => onSelectProductFilter('all')}
          >
            All ({templates.length})
          </button>
          {products.map((prod) => {
            const count = templates.filter((t) => t.productId === prod.id).length;
            return (
              <button
                key={prod.id}
                type="button"
                className={`filter-pill${selectedProductFilter === prod.id ? ' active' : ''}`}
                onClick={() => onSelectProductFilter(prod.id)}
              >
                {prod.title} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty">
          No templates yet for this product. Click <strong>+ Add template</strong> to create one!
        </div>
      ) : (
        <div className="tpl-admin-grid">
          {filtered.map((tpl) => {
            const prod = productMap.get(tpl.productId);
            return (
              <article
                key={tpl.id}
                className={`tpl-admin-card${tpl.isActive === false ? ' inactive' : ''}`}
              >
                <div className="tpl-admin-stage">
                  <TemplatePreview template={tpl} product={prod} compact />
                </div>
                <div className="tpl-admin-meta">
                  <div>
                    <h3>{tpl.name}</h3>
                    <small>
                      {prod?.title || 'Product'}
                      {tpl.badge ? ` · ${tpl.badge}` : ''}
                    </small>
                  </div>
                  <span className="status-badge st-contacted">{tpl.layout}</span>
                </div>
                <div className="prod-admin-foot">
                  <button
                    type="button"
                    className="btn-xs primary"
                    onClick={() =>
                      setModal({ mode: 'edit', data: { ...tpl, imageData: '' } })
                    }
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-xs"
                    disabled={busyId === tpl.id}
                    onClick={() => handleToggleActive(tpl)}
                  >
                    {tpl.isActive === false ? 'Show' : 'Hide'}
                  </button>
                  <button
                    type="button"
                    className="btn-xs danger"
                    disabled={busyId === tpl.id}
                    onClick={() => handleDelete(tpl)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true">
          <form className="admin-modal" onSubmit={handleSave}>
            <div className="admin-modal-head">
              <h2>{modal.mode === 'create' ? 'Add Product Template' : `Edit ${modal.data.name}`}</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="tpl-modal-preview">
              <TemplatePreview template={modal.data} product={previewProduct} />
            </div>

            <div className="fgrid" style={{ marginTop: '14px' }}>
              <div className="field">
                <label htmlFor="tpl-prod">Product / Card Type</label>
                <select
                  id="tpl-prod"
                  required
                  value={modal.data.productId}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, productId: e.target.value },
                    })
                  }
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="tpl-name">Template Name</label>
                <input
                  id="tpl-name"
                  required
                  placeholder="e.g. Royal Gold Invite"
                  value={modal.data.name}
                  onChange={(e) =>
                    setModal({ ...modal, data: { ...modal.data, name: e.target.value } })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="tpl-badge">Style Tag / Badge</label>
                <input
                  id="tpl-badge"
                  placeholder="e.g. Luxury, Minimal, 350 GSM"
                  value={modal.data.badge || ''}
                  onChange={(e) =>
                    setModal({ ...modal, data: { ...modal.data, badge: e.target.value } })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="tpl-layout">Layout Style</label>
                <select
                  id="tpl-layout"
                  value={modal.data.layout}
                  onChange={(e) =>
                    setModal({ ...modal, data: { ...modal.data, layout: e.target.value } })
                  }
                >
                  {LAYOUT_OPTIONS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field full">
                <label>Quick Color Presets</label>
                <div className="pill-row">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className="filter-pill"
                      onClick={() =>
                        setModal({
                          ...modal,
                          data: {
                            ...modal.data,
                            bgColor: preset.bgColor,
                            accentColor: preset.accentColor,
                            textColor: preset.textColor,
                          },
                        })
                      }
                    >
                      <span
                        className="swatch-dot"
                        style={{ background: preset.accentColor }}
                      />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field full">
                <div className="color-triple">
                  <div>
                    <label htmlFor="tpl-bg">Background</label>
                    <input
                      id="tpl-bg"
                      type="color"
                      value={modal.data.bgColor}
                      onChange={(e) =>
                        setModal({
                          ...modal,
                          data: { ...modal.data, bgColor: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="tpl-acc">Accent</label>
                    <input
                      id="tpl-acc"
                      type="color"
                      value={modal.data.accentColor}
                      onChange={(e) =>
                        setModal({
                          ...modal,
                          data: { ...modal.data, accentColor: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="tpl-txt">Text</label>
                    <input
                      id="tpl-txt"
                      type="color"
                      value={modal.data.textColor}
                      onChange={(e) =>
                        setModal({
                          ...modal,
                          data: { ...modal.data, textColor: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="field">
                <label htmlFor="tpl-stitle">Sample Title</label>
                <input
                  id="tpl-stitle"
                  value={modal.data.sampleTitle || ''}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, sampleTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="tpl-ssub">Sample Subtitle</label>
                <input
                  id="tpl-ssub"
                  value={modal.data.sampleSubtitle || ''}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, sampleSubtitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="field full">
                <label htmlFor="tpl-sfoot">Sample Footer / Contact</label>
                <input
                  id="tpl-sfoot"
                  value={modal.data.sampleFooter || ''}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      data: { ...modal.data, sampleFooter: e.target.value },
                    })
                  }
                />
              </div>

              <div className="field full">
                <label htmlFor="tpl-upload">
                  Optional: Upload custom template artwork image (PNG/JPG/WebP)
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    id="tpl-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    style={{ flex: '1 1 200px' }}
                  />
                  {modal.data.imageUrl && (
                    <button
                      type="button"
                      className="btn-xs danger"
                      onClick={() =>
                        setModal({
                          ...modal,
                          data: { ...modal.data, imageUrl: '', imageData: '' },
                        })
                      }
                    >
                      Use live layout instead
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="quote-actions" style={{ marginTop: '18px' }}>
              <button type="submit" className="btn btn-primary" disabled={Boolean(busyId)}>
                {modal.mode === 'create' ? 'Add template' : 'Save template'}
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
