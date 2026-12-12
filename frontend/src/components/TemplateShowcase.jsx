import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStorefront } from '../context/StorefrontContext';
import { usePageTransition } from '../context/TransitionContext';
import TemplatePreview from './TemplatePreview';

export default function TemplateShowcase({
  sectionRef,
  activeProductId,
  onSelectProductId,
  onUseTemplate,
}) {
  const { products, templates } = useStorefront();
  const { navigateWithTransition } = usePageTransition();
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customSubtitle, setCustomSubtitle] = useState('');
  const [customFooter, setCustomFooter] = useState('');

  const currentProductId = activeProductId || products[0]?.id || '';
  const currentProduct = useMemo(
    () => products.find((p) => p.id === currentProductId) || products[0],
    [products, currentProductId]
  );

  const productTemplates = useMemo(
    () => templates.filter((t) => t.productId === currentProduct?.id),
    [templates, currentProduct]
  );

  const selectedTemplate = useMemo(
    () =>
      productTemplates.find((t) => t.id === selectedTemplateId) ||
      productTemplates[0] ||
      null,
    [productTemplates, selectedTemplateId]
  );

  useEffect(() => {
    if (productTemplates.length > 0) {
      const stillValid = productTemplates.some((t) => t.id === selectedTemplateId);
      if (!stillValid) {
        setSelectedTemplateId(productTemplates[0].id);
      }
    } else {
      setSelectedTemplateId('');
    }
  }, [productTemplates, selectedTemplateId]);

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplateId(tpl.id);
    setCustomTitle('');
    setCustomSubtitle('');
    setCustomFooter('');
  };

  if (templates.length === 0) return null;

  return (
    <section className="tpl-showcase" id="templates" ref={sectionRef}>
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="eyebrow">Design templates</span>
            <h2>Different templates for every product &amp; card.</h2>
          </div>
          <p className="lead">
            Pick a product below, try your own text on any template, and send it straight with your
            enquiry.
          </p>
        </div>

        <div className="tpl-prod-tabs" role="tablist" aria-label="Choose product templates">
          {products.map((prod) => {
            const count = templates.filter((t) => t.productId === prod.id).length;
            const active = prod.id === currentProduct?.id;
            return (
              <button
                key={prod.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`tpl-prod-tab${active ? ' active' : ''}`}
                onClick={() => {
                  onSelectProductId(prod.id);
                  setCustomTitle('');
                  setCustomSubtitle('');
                  setCustomFooter('');
                }}
              >
                <span>{prod.title}</span>
                <small>{count}</small>
              </button>
            );
          })}
        </div>

        {productTemplates.length === 0 ? (
          <div className="tpl-empty">
            No preset templates published yet for <strong>{currentProduct?.title}</strong> — send us
            your idea below and we’ll design one for you!
          </div>
        ) : (
          <div className="tpl-studio">
            <div className="tpl-picker-grid">
              {productTemplates.map((tpl) => {
                const isSelected = selectedTemplate?.id === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`tpl-pick-card${isSelected ? ' selected' : ''}`}
                    onClick={() => handleSelectTemplate(tpl)}
                  >
                    <div className="tpl-pick-thumb">
                      <TemplatePreview template={tpl} product={currentProduct} compact />
                    </div>
                    <div className="tpl-pick-info">
                      <strong>{tpl.name}</strong>
                      {tpl.badge && <span>{tpl.badge}</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedTemplate && (
              <div className="tpl-live-panel">
                <div className="tpl-live-stage">
                  <TemplatePreview
                    template={selectedTemplate}
                    product={currentProduct}
                    customText={{
                      title: customTitle || selectedTemplate.sampleTitle,
                      subtitle: customSubtitle || selectedTemplate.sampleSubtitle,
                      footer: customFooter || selectedTemplate.sampleFooter,
                    }}
                  />
                </div>

                <div className="tpl-live-form">
                  <div className="tpl-live-head">
                    <div>
                      <small>{currentProduct?.title} template</small>
                      <h3>{selectedTemplate.name}</h3>
                    </div>
                    {selectedTemplate.badge && (
                      <span className="tpl-live-badge">{selectedTemplate.badge}</span>
                    )}
                  </div>

                  {!selectedTemplate.imageUrl ? (
                    <div className="tpl-custom-fields">
                      <div className="field">
                        <label htmlFor="live-title">Your Name / Brand</label>
                        <input
                          id="live-title"
                          placeholder={selectedTemplate.sampleTitle || 'Enter brand or name'}
                          value={customTitle}
                          onChange={(e) => setCustomTitle(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="live-sub">Tagline / Offer / Role</label>
                        <input
                          id="live-sub"
                          placeholder={selectedTemplate.sampleSubtitle || 'Subtitle or offer'}
                          value={customSubtitle}
                          onChange={(e) => setCustomSubtitle(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="live-foot">Phone / City / Handle</label>
                        <input
                          id="live-foot"
                          placeholder={selectedTemplate.sampleFooter || 'Contact or handle'}
                          value={customFooter}
                          onChange={(e) => setCustomFooter(e.target.value)}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="tpl-img-note">
                      Custom artwork preview uploaded by Printss4You. We personalize all text,
                      colors, and contact details before printing.
                    </p>
                  )}

                  <div className="tpl-live-actions" style={{ display: 'grid', gap: '10px', marginTop: '14px' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() =>
                        onUseTemplate({
                          product: currentProduct,
                          template: selectedTemplate,
                          customDetails: {
                            title: customTitle.trim(),
                            subtitle: customSubtitle.trim(),
                            footer: customFooter.trim(),
                          },
                        })
                      }
                    >
                      Use this template &amp; Enquire →
                    </button>
                    <Link
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'center' }}
                      to={`/book?product=${encodeURIComponent(
                        currentProduct?.pickValue || currentProduct?.title || ''
                      )}&template=${encodeURIComponent(selectedTemplate.id)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateWithTransition(
                          `/book?product=${encodeURIComponent(
                            currentProduct?.pickValue || currentProduct?.title || ''
                          )}&template=${encodeURIComponent(selectedTemplate.id)}`
                        );
                      }}
                    >
                      Customize &amp; Book this template →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
