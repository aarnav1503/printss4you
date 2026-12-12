import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStorefront } from '../context/StorefrontContext';
import { usePageTransition } from '../context/TransitionContext';
import { appRequest } from '../utils/apiClient';
import './booking/booking.css';
import {
  ACCEPTED_FORMATS,
  ACCEPTED_LABEL,
  CATEGORIES,
  COLOR_OPTIONS,
  DEMO_COUPONS,
  DEMO_DELIVERY_FEE,
  DESIGN_FEE,
  EXPRESS_RATE,
  PRINT_TYPES,
  PRODUCTS,
  PRODUCT_NAMES,
  SIDE_OPTIONS,
  TIME_SLOTS,
  createItemConfig,
  estimateItem,
  getMergedTemplatesForProduct,
  money,
} from '../data/bookingData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import ParcelKitBuilder from './booking/ParcelKitBuilder';
import BookingExtras from './booking/BookingExtras';
import LivePrintPreview from './booking/LivePrintPreview';

const DRAFT_KEY = 'printss4you_booking_draft_v1';
const STEPS = ['Services', 'Customize', 'Design', 'Details', 'Review'];

const BLANK_FORM = {
  fulfillment: 'Delivery',
  date: '',
  timeSlot: TIME_SLOTS[0],
  address: '',
  city: '',
  pin: '',
  urgent: false,
  deliveryNotes: '',
  customerType: 'New customer',
  name: '',
  phone: '',
  whatsapp: '',
  sameAsMobile: true,
  email: '',
  company: '',
  gst: '',
};

const formatSize = (bytes) =>
  bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(2)} MB`;

const isImageFile = (file) => file.type?.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name);

const wrapFiles = (fileList, idRef) =>
  Array.from(fileList || []).map((file) => ({
    id: idRef.current++,
    file,
    name: file.name,
    size: file.size,
    previewUrl: isImageFile(file) ? URL.createObjectURL(file) : '',
  }));

export default function BookNow() {
  const { settings, products: adminProducts, templates: adminTemplates } = useStorefront();
  const { navigateWithTransition } = usePageTransition();
  const [searchParams] = useSearchParams();
  const PHONE_DISPLAY = settings.phoneDisplay;
  const PHONE_HREF = settings.phoneHref;
  const whatsappNumber = settings.whatsappNumber || '919821911674';
  const reduced = usePrefersReducedMotion();
  const nextId = useRef(1);
  const stepHeadRef = useRef(null);
  const doneRef = useRef(null);
  const replaceInputRef = useRef({ target: null, id: null });
  const hiddenReplaceRef = useRef(null);

  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const initialDraft = useMemo(loadDraft, []);

  const [step, setStep] = useState(initialDraft?.step || 0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [items, setItems] = useState(
    initialDraft?.items?.length ? initialDraft.items : [createItemConfig('Visiting cards')]
  );
  const [activeProduct, setActiveProduct] = useState(
    initialDraft?.activeProduct || initialDraft?.items?.[0]?.product || 'Visiting cards'
  );

  const [designFiles, setDesignFiles] = useState([]);
  const [refFiles, setRefFiles] = useState([]);
  const [designNotes, setDesignNotes] = useState(initialDraft?.designNotes || '');
  const [requestDesign, setRequestDesign] = useState(initialDraft?.requestDesign ?? false);

  const [form, setForm] = useState(initialDraft?.form ? { ...BLANK_FORM, ...initialDraft.form } : BLANK_FORM);
  const [couponInput, setCouponInput] = useState(initialDraft?.couponInput || '');
  const [appliedCoupon, setAppliedCoupon] = useState(initialDraft?.appliedCoupon || '');
  const [couponMsg, setCouponMsg] = useState('');

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeContact, setAgreeContact] = useState(false);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(Boolean(initialDraft));

  // Allow deep-linking to a specific product & Admin template via /book?product=...&template=...
  useEffect(() => {
    const qpProd = searchParams.get('product');
    const qpTpl = searchParams.get('template');
    if (qpProd && PRODUCTS[qpProd]) {
      setItems((prev) => {
        const exists = prev.some((i) => i.product === qpProd);
        if (exists) {
          return prev.map((i) =>
            i.product === qpProd && qpTpl ? { ...i, templateId: qpTpl } : i
          );
        }
        const cfg = createItemConfig(qpProd);
        if (qpTpl) cfg.templateId = qpTpl;
        return [...prev, cfg];
      });
      setActiveProduct(qpProd);
      if (qpTpl) setStep(1);
    }
  }, [searchParams]);

  // Auto-save form progress to localStorage
  useEffect(() => {
    if (submitted) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          step,
          items,
          activeProduct,
          designNotes,
          requestDesign,
          form,
          couponInput,
          appliedCoupon,
        })
      );
      setSavedNotice(true);
    } catch {
      // Ignore storage quota errors
    }
  }, [step, items, activeProduct, designNotes, requestDesign, form, couponInput, appliedCoupon, submitted]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      designFiles.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
      refFiles.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
    };
  }, []);

  useEffect(() => {
    if (submitted) doneRef.current?.focus();
  }, [submitted]);

  const goToStep = (target) => {
    setErrors({});
    setStep(target);
    stepHeadRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  // Filtered products in Step 1
  const visibleProducts = PRODUCT_NAMES.filter((name) => {
    const p = PRODUCTS[name];
    const matchCat = category === 'All' || p.category === category;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q || name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const toggleProduct = (product) => {
    const exists = items.some((i) => i.product === product);
    if (exists) {
      const next = items.filter((i) => i.product !== product);
      setItems(next);
      if (activeProduct === product) {
        setActiveProduct(next[0]?.product || '');
      }
      setStatus(`${product} removed from selection.`);
    } else {
      setItems([...items, createItemConfig(product)]);
      setActiveProduct(product);
      setStatus(`${product} selected.`);
    }
  };

  const addProducts = (productList) => {
    const existing = new Set(items.map((i) => i.product));
    const added = productList.filter((name) => !existing.has(name)).map(createItemConfig);
    if (added.length) {
      setItems([...items, ...added]);
    }
    if (productList.length) setActiveProduct(productList[0]);
  };

  const selectProductFromBundle = (product) => {
    addProducts([product]);
    setStatus(`${product} added to selection.`);
  };

  const currentItem = items.find((i) => i.product === activeProduct) || items[0] || null;
  const currentMeta = currentItem ? PRODUCTS[currentItem.product] : null;
  const currentTemplates = useMemo(
    () =>
      currentItem
        ? getMergedTemplatesForProduct(currentItem.product, adminProducts, adminTemplates)
        : [],
    [currentItem, adminProducts, adminTemplates]
  );
  const currentTpl =
    currentTemplates.find((t) => t.id === currentItem?.templateId) || currentTemplates[0] || null;
  const currentIdx = currentItem ? items.findIndex((i) => i.product === currentItem.product) : -1;
  const currentEst = currentItem ? estimateItem(currentItem) : null;

  const updateActiveItem = (patch) => {
    if (!currentItem) return;
    setItems((prev) =>
      prev.map((item) => (item.product === currentItem.product ? { ...item, ...patch } : item))
    );
  };

  // File handlers
  const handleAddFiles = (target, fileList) => {
    const wrapped = wrapFiles(fileList, nextId);
    if (!wrapped.length) return;
    if (target === 'design') {
      setDesignFiles((prev) => [...prev, ...wrapped]);
      setStatus(`${wrapped.length} design file(s) attached.`);
    } else {
      setRefFiles((prev) => [...prev, ...wrapped]);
      setStatus(`${wrapped.length} reference image(s) attached.`);
    }
  };

  const handleRemoveFile = (target, id) => {
    const setter = target === 'design' ? setDesignFiles : setRefFiles;
    setter((prev) => {
      const found = prev.find((f) => f.id === id);
      if (found?.previewUrl) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const triggerReplaceFile = (target, id) => {
    replaceInputRef.current = { target, id };
    hiddenReplaceRef.current?.click();
  };

  const handleReplaceChange = (e) => {
    const file = e.target.files?.[0];
    const { target, id } = replaceInputRef.current;
    e.target.value = '';
    if (!file || !target) return;
    const setter = target === 'design' ? setDesignFiles : setRefFiles;
    const replacement = wrapFiles([file], nextId)[0];
    setter((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
        return replacement;
      })
    );
    setStatus(`Replaced file with ${file.name}.`);
  };

  // Price calculations
  const itemEstimates = items.map((item) => ({
    item,
    est: estimateItem(item),
  }));
  const quoteRequired = !items.length || itemEstimates.some((x) => x.est.quoteRequired);
  const printSubtotal = itemEstimates.reduce((s, x) => s + x.est.base, 0);
  const customCharges = itemEstimates.reduce((s, x) => s + x.est.extraFee, 0);
  const designCharges = requestDesign && items.length ? DESIGN_FEE : 0;
  const deliveryCharges =
    form.fulfillment === 'Delivery' && items.length ? DEMO_DELIVERY_FEE : 0;
  const urgentCharge =
    !quoteRequired && form.urgent ? Math.round((printSubtotal + customCharges) * EXPRESS_RATE) : 0;
  const gross = printSubtotal + customCharges + designCharges + deliveryCharges + urgentCharge;
  const couponRate = DEMO_COUPONS[appliedCoupon]?.rate || 0;
  const discountAmount = !quoteRequired ? Math.round(gross * couponRate) : 0;
  const estimatedTotal = Math.max(0, gross - discountAmount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon('');
      setCouponMsg('Enter a coupon code (demo code: PRINT10).');
      return;
    }
    if (DEMO_COUPONS[code]) {
      setAppliedCoupon(code);
      setCouponMsg(`Applied ${DEMO_COUPONS[code].label}.`);
    } else {
      setAppliedCoupon('');
      setCouponMsg('Invalid demo code. Coupon eligibility is confirmed with our team.');
    }
  };

  // Step validation
  const validateStep = (idx) => {
    const next = {};
    if (idx === 0 && !items.length) {
      next.items = 'Select at least one product or load a bundle to continue.';
    }
    if (idx === 1) {
      items.forEach((it) => {
        const min = PRODUCTS[it.product].minQty;
        if (!Number.isInteger(Number(it.qty)) || Number(it.qty) < min) {
          next.qty = `${it.product} requires a minimum quantity of ${min}.`;
        }
      });
    }
    if (idx === 2) {
      if (!requestDesign && !designFiles.length && !designNotes.trim()) {
        next.design = 'Upload at least one design file, add instructions, or request design assistance.';
      }
    }
    if (idx === 3) {
      if (form.name.trim().length < 2) next.name = 'Please enter your full name.';
      const cleanPhone = form.phone.replace(/[\s-]/g, '');
      if (!/^(\+?91)?[6-9]\d{9}$/.test(cleanPhone)) {
        next.phone = 'Enter a valid 10-digit mobile number.';
      }
      const waNumber = form.sameAsMobile ? cleanPhone : form.whatsapp.replace(/[\s-]/g, '');
      if (!/^(\+?91)?[6-9]\d{9}$/.test(waNumber)) {
        next.whatsapp = 'Enter a valid 10-digit WhatsApp number.';
      }
      if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        next.email = 'Enter a valid email address.';
      }
      if (form.gst.trim() && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i.test(form.gst.trim())) {
        next.gst = 'Enter a valid 15-character GSTIN (or leave blank).';
      }
      if (form.fulfillment === 'Delivery') {
        if (form.address.trim().length < 5) next.address = 'Enter your street / delivery address.';
        if (form.city.trim().length < 2) next.city = 'Enter your city & state.';
        if (!/^[1-9]\d{5}$/.test(form.pin.trim())) next.pin = 'Enter a valid 6-digit PIN code.';
      }
    }
    if (idx === 4) {
      if (!agreeTerms) next.terms = 'Please accept the booking terms.';
      if (!agreeContact) next.contact = 'Please confirm consent to be contacted.';
    }

    setErrors(next);
    if (Object.keys(next).length) {
      setStatus(Object.values(next)[0]);
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    goToStep(Math.min(STEPS.length - 1, step + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(3)) {
      goToStep(3);
      return;
    }
    if (!validateStep(4)) return;

    setSubmitting(true);
    setStatus('Submitting your booking request...');

    const waDisplay = form.sameAsMobile ? form.phone.trim() : form.whatsapp.trim();
    const firstItem = items[0];
    const firstTpls = firstItem
      ? getMergedTemplatesForProduct(firstItem.product, adminProducts, adminTemplates)
      : [];
    const firstTplObj =
      firstItem?.templateId === 'custom-own'
        ? { id: 'custom-own', name: 'Own artwork' }
        : firstTpls.find((t) => t.id === firstItem?.templateId) || firstTpls[0];
    const totalQty = items.reduce((sum, it) => sum + (Number(it.qty) || 0), 0);

    const buildSummary = (refId) =>
      [
        `Printss4You Booking Request: ${refId}`,
        `Customer: ${form.name.trim()} (${form.customerType})`,
        `Mobile: ${form.phone.trim()} | WhatsApp: ${waDisplay}`,
        form.email.trim() ? `Email: ${form.email.trim()}` : null,
        form.company.trim() ? `Company: ${form.company.trim()}` : null,
        form.gst.trim() ? `GSTIN: ${form.gst.trim().toUpperCase()}` : null,
        '',
        'Products:',
        ...items.map((it) => {
          const p = PRODUCTS[it.product];
          const tpls = getMergedTemplatesForProduct(it.product, adminProducts, adminTemplates);
          const tplName =
            it.templateId === 'custom-own'
              ? 'Own artwork'
              : tpls.find((t) => t.id === it.templateId)?.name || tpls[0].name;
          const est = estimateItem(it);
          const priceTxt = est.quoteRequired ? 'Quotation required' : money(est.amount);
          return `• ${it.product} — Qty: ${it.qty} | Template: ${tplName} | ${p.sizes[it.sizeIdx]} | ${p.finishes[it.finishIdx]} | ${it.color} | ${it.printType} | ${it.sides} | Finish: ${it.extra} (${priceTxt})`;
        }),
        '',
        `Design: ${requestDesign ? 'Design assistance requested' : 'Customer artwork'} | Files: ${designFiles.map((f) => f.name).join(', ') || 'None attached'}`,
        referenceSummary(refFiles, designNotes),
        `Fulfillment: ${form.fulfillment}${form.urgent ? ' (URGENT)' : ''}`,
        form.date ? `Preferred Date: ${form.date} (${form.timeSlot})` : `Time Slot: ${form.timeSlot}`,
        form.fulfillment === 'Delivery'
          ? `Address: ${form.address.trim()}, ${form.city.trim()} - ${form.pin.trim()}`
          : 'Pickup from Printss4You press',
        form.deliveryNotes.trim() ? `Notes: ${form.deliveryNotes.trim()}` : null,
        `Estimate: ${quoteRequired ? 'Quotation required on review' : money(estimatedTotal)}`,
      ]
        .filter((line) => line !== null)
        .join('\n');

    let refId = `P4U-${Math.floor(1000 + Math.random() * 9000)}`;
    let savedToServer = false;

    try {
      const productLabel =
        items.length > 1
          ? `${firstItem.product} (+${items.length - 1} more)`
          : firstItem?.product || 'Custom Print';
      const detailSummary = buildSummary('BOOKING');
      const data = await appRequest('/api/enquiries', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          phone: form.phone.replace(/[\s-]/g, ''),
          product: productLabel,
          qty: String(totalQty || ''),
          templateId: firstTplObj?.id || '',
          templateName: firstTplObj?.name || '',
          message: detailSummary.slice(0, 980),
        },
      });
      if (data?.enquiry?.enquiryCode) {
        refId = data.enquiry.enquiryCode;
        savedToServer = true;
      }
    } catch {
      // Keep local booking summary fallback if submission fails
    }

    setSubmitting(false);
    setCopied(false);
    setSubmitted({ refId, summary: buildSummary(refId), savedToServer });
    setStatus(`Booking request ${refId} ${savedToServer ? 'submitted' : 'prepared'}.`);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    setItems([createItemConfig('Visiting cards')]);
    setActiveProduct('Visiting cards');
    setDesignFiles([]);
    setRefFiles([]);
    setDesignNotes('');
    setRequestDesign(false);
    setForm(BLANK_FORM);
    setCouponInput('');
    setAppliedCoupon('');
    setCouponMsg('');
    setErrors({});
    setSavedNotice(false);
    setStep(0);
    setSubmitted(null);
    setStatus('Saved draft cleared.');
  };

  const handleCopySummary = () => {
    if (!submitted) return;
    navigator.clipboard
      ?.writeText(submitted.summary)
      .then(() => setCopied(true), () => setStatus('Copy failed — select summary text manually.'));
  };

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className={`bk wrap${reduced ? ' still' : ''}`}>
      <input
        ref={hiddenReplaceRef}
        type="file"
        accept={ACCEPTED_FORMATS}
        className="sr"
        onChange={handleReplaceChange}
      />

      {/* 1. Page Header */}
      <header className="bk-header" ref={stepHeadRef}>
        <div className="bk-header-top">
          <Link
            className="bk-back"
            to="/"
            onClick={(e) => {
              e.preventDefault();
              navigateWithTransition('/');
            }}
          >
            ← Back to home
          </Link>
          <div className="bk-header-tools">
            {savedNotice && !submitted && (
              <span className="bk-draft-tag">
                Draft auto-saved
                <button type="button" onClick={handleClearDraft}>
                  Reset
                </button>
              </span>
            )}
            <a
              className="btn btn-whatsapp btn-sm"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/${whatsappNumber}?text=Hi%20Printss4You%2C%20I%20need%20help%20with%20a%20print%20booking.`}
            >
              WhatsApp support
            </a>
          </div>
        </div>
        <span className="eyebrow">Printss4You Booking Studio</span>
        <h1 className="bk-title">Book your print order</h1>
        <p className="bk-sub">
          Choose your print products, customize finishes, attach design files, and schedule All-India delivery or pickup.
        </p>

        {/* Multi-step progress indicator */}
        {!submitted && (
          <nav className="bk-stepper" aria-label="Booking steps">
            {STEPS.map((label, idx) => {
              const isCurrent = step === idx;
              const isDone = idx < step;
              const canClick = idx < step;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={!canClick}
                  className={`bk-step-btn${isCurrent ? ' current' : ''}${isDone ? ' done' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => canClick && goToStep(idx)}
                >
                  <span className="bk-step-num">{isDone ? '✓' : idx + 1}</span>
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <p className="sr" role="status" aria-live="polite">
        {status}
      </p>

      {/* Success Screen */}
      {submitted ? (
        <section className="bk-panel bk-done" ref={doneRef} tabIndex={-1} aria-labelledby="bk-done-h">
          <span className="eyebrow">{submitted.savedToServer ? 'Booking submitted' : 'Request prepared'}</span>
          <h2 id="bk-done-h">Booking reference: {submitted.refId}</h2>
          <p>
            {submitted.savedToServer
              ? 'Your booking request has been saved to our Printss4You queue. You can also send this summary directly on WhatsApp or call us to share artwork files & confirm proof.'
              : 'Your booking details are validated and ready. Send this summary on WhatsApp or call us to confirm proof & dispatch.'}
          </p>
          <pre>{submitted.summary}</pre>
          <div className="bk-chips">
            <a
              className="btn btn-primary"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(submitted.summary)}`}
            >
              Send on WhatsApp
            </a>
            <button type="button" className="btn btn-ghost" onClick={handleCopySummary}>
              {copied ? 'Copied ✓' : 'Copy booking summary'}
            </button>
            <a className="btn btn-ghost" href={PHONE_HREF}>
              Call {PHONE_DISPLAY}
            </a>
            <button type="button" className="btn btn-ghost" onClick={handleClearDraft}>
              Start new booking
            </button>
          </div>
        </section>
      ) : (
        <div className="bk-main">
          <div className="bk-flow">
            {/* STEP 1: Service Selection + Brand Kit + Starter Bundles */}
            {step === 0 && (
              <div className="bk-step-panel">
                <section className="bk-panel" aria-labelledby="bk-srv-h">
                  <div className="bk-panel-head">
                    <div>
                      <h2 id="bk-srv-h">1. Select products &amp; services</h2>
                      <p className="bk-muted">
                        Pick one or multiple products. You can customize sizes, materials, and quantities next.
                      </p>
                    </div>
                    <span className="bk-count-pill">
                      {items.length} selected
                    </span>
                  </div>

                  {/* Search & Category Filters */}
                  <div className="bk-filter-bar">
                    <input
                      type="search"
                      aria-label="Search printing products"
                      placeholder="Search visiting cards, stickers, wedding cards..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <div className="bk-cat-tabs" role="tablist" aria-label="Product categories">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={category === cat}
                          className={category === cat ? 'active' : ''}
                          onClick={() => setCategory(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bk-prod-grid">
                    {visibleProducts.map((name) => {
                      const p = PRODUCTS[name];
                      const selected = items.some((i) => i.product === name);
                      return (
                        <article
                          key={name}
                          className={`bk-prod-card${selected ? ' selected' : ''}`}
                        >
                          <div className="bk-prod-top">
                            <span className="bk-prod-cat">{p.category}</span>
                            {p.popular && <span className="bk-pop">Popular</span>}
                          </div>
                          <div className="bk-prod-art">
                            <svg viewBox={p.vb} aria-hidden="true">
                              <use href={`#${p.icon}`} />
                            </svg>
                          </div>
                          <h3>{name}</h3>
                          <p>{p.description}</p>
                          <div className="bk-prod-meta">
                            <span>Min qty: {p.minQty}</span>
                            <span>{p.turnaround}</span>
                          </div>
                          <div className="bk-prod-actions">
                            <button
                              type="button"
                              className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-ghost'}`}
                              onClick={() => toggleProduct(name)}
                            >
                              {selected ? 'Selected ✓' : 'Select'}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                    {!visibleProducts.length && (
                      <p className="bk-muted">No matching products found. Try clearing your search filter.</p>
                    )}
                  </div>

                  {errors.items && <p className="err">{errors.items}</p>}
                  <div className="bk-step-nav">
                    <span className="bk-muted">
                      Selected: {items.map((i) => i.product).join(', ') || 'None'}
                    </span>
                    <button type="button" className="btn btn-primary" onClick={handleNext}>
                      Continue to Customize →
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* STEP 2: Product Customization */}
            {step === 1 && currentItem && currentMeta && (
              <section className="bk-panel bk-step-panel" aria-labelledby="bk-cust-h">
                <div className="bk-panel-head">
                  <div>
                    <h2 id="bk-cust-h">2. Customize selected products</h2>
                    <p className="bk-muted">
                      Configure dimensions, stock, colour, print type, sides, and finishing for each selected product.
                    </p>
                  </div>
                  <button type="button" className="bk-link-btn" onClick={() => goToStep(0)}>
                    + Add / change products
                  </button>
                </div>

                {/* Product switcher & quick add */}
                <div className="bk-cust-switcher">
                  <div className="bk-cust-switch-top">
                    <span className="bk-field-label">
                      Select item to customize ({items.length} in order):
                    </span>
                    {items.length < PRODUCT_NAMES.length && (
                      <select
                        aria-label="Add another product to customize"
                        className="bk-quick-add"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            addProducts([e.target.value]);
                          }
                        }}
                      >
                        <option value="">+ Add another product...</option>
                        {PRODUCT_NAMES.filter((n) => !items.some((i) => i.product === n)).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className="bk-prod-tabs" role="tablist" aria-label="Selected products">
                    {items.map((it, idx) => {
                      const isActive = it.product === currentItem.product;
                      return (
                        <button
                          key={it.product}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={isActive ? 'active' : ''}
                          onClick={() => setActiveProduct(it.product)}
                        >
                          {idx + 1}. {it.product} · {it.qty} pcs
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bk-cust-meta bk-cust-strip">
                  <span>
                    Customizing: <strong>{currentItem.product}</strong> ({currentIdx + 1}/{items.length})
                  </span>
                  <span>Min qty: <strong>{currentMeta.minQty}</strong></span>
                  <span>Turnaround: <strong>{currentMeta.turnaround}</strong></span>
                  <span>
                    Item est.:{' '}
                    <strong>
                      {currentEst?.quoteRequired ? 'Quotation required' : money(currentEst?.amount || 0)}
                    </strong>
                  </span>
                </div>

                {/* Pre-uploaded template selector */}
                <div className="bk-tpl-box">
                  <div className="bk-cust-switch-top">
                    <span className="bk-field-label">Pre-uploaded template</span>
                    <span className="bk-muted" style={{ margin: 0, fontSize: '0.84rem' }}>
                      Pick a template or upload your own artwork in Step 3
                    </span>
                  </div>
                  <div className="bk-tpl-grid" role="radiogroup" aria-label="Pre-uploaded templates">
                    {currentTemplates.map((tpl) => {
                      const active = (currentItem.templateId || currentTemplates[0].id) === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`bk-tpl-btn${active ? ' active' : ''}`}
                          onClick={() => updateActiveItem({ templateId: tpl.id })}
                        >
                          {tpl.imageUrl ? (
                            <img
                              src={tpl.imageUrl}
                              alt=""
                              className="bk-tpl-swatch bk-tpl-swatch-img"
                              aria-hidden="true"
                            />
                          ) : (
                            <span
                              className="bk-tpl-swatch"
                              style={{
                                background: tpl.swatch[0],
                                borderColor: tpl.swatch[1],
                              }}
                              aria-hidden="true"
                            >
                              <i style={{ background: tpl.swatch[1] }} />
                            </span>
                          )}
                          <span>{tpl.name}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={currentItem.templateId === 'custom-own'}
                      className={`bk-tpl-btn${currentItem.templateId === 'custom-own' ? ' active' : ''}`}
                      onClick={() => updateActiveItem({ templateId: 'custom-own' })}
                    >
                      <span className="bk-tpl-swatch bk-tpl-own" aria-hidden="true">
                        +
                      </span>
                      <span>Own file / blank</span>
                    </button>
                  </div>

                  {currentItem.templateId !== 'custom-own' && currentTpl && (
                    <div className="fgrid bk-tpl-inputs">
                      <label className="field">
                        Template headline / brand text
                        <input
                          placeholder={currentTpl.defaultTitle}
                          value={currentItem.previewTitle || ''}
                          onChange={(e) => updateActiveItem({ previewTitle: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        Template subtitle / tagline
                        <input
                          placeholder={currentTpl.defaultSub}
                          value={currentItem.previewSub || ''}
                          onChange={(e) => updateActiveItem({ previewSub: e.target.value })}
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div className="fgrid">
                  <label className="field">
                    Size / Format
                    <select
                      value={currentItem.sizeIdx}
                      onChange={(e) => updateActiveItem({ sizeIdx: Number(e.target.value) })}
                    >
                      {currentMeta.sizes.map((sz, i) => (
                        <option key={sz} value={i}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    Material &amp; Paper Type
                    <select
                      value={currentItem.finishIdx}
                      onChange={(e) => updateActiveItem({ finishIdx: Number(e.target.value) })}
                    >
                      {currentMeta.finishes.map((fn, i) => (
                        <option key={fn} value={i}>
                          {fn}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    Colour Option
                    <select
                      value={currentItem.color}
                      onChange={(e) => updateActiveItem({ color: e.target.value })}
                    >
                      {COLOR_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    Printing Type
                    <select
                      value={currentItem.printType}
                      onChange={(e) => updateActiveItem({ printType: e.target.value })}
                    >
                      {PRINT_TYPES.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="field">
                    <span className="bk-field-label">Printing Sides</span>
                    <div className="bk-seg">
                      {SIDE_OPTIONS.map((side) => (
                        <button
                          key={side}
                          type="button"
                          className={currentItem.sides === side ? 'active' : ''}
                          onClick={() => updateActiveItem({ sides: side })}
                        >
                          {side}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="field">
                    Finishing Option
                    <select
                      value={currentItem.extra}
                      onChange={(e) => updateActiveItem({ extra: e.target.value })}
                    >
                      {currentMeta.extras.map((ex) => (
                        <option key={ex} value={ex}>
                          {ex}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    Quantity
                    <select
                      value={currentItem.useCustomQty ? 'custom' : currentItem.qty}
                      onChange={(e) => {
                        if (e.target.value === 'custom') {
                          updateActiveItem({ useCustomQty: true, customQty: String(currentItem.qty) });
                        } else {
                          updateActiveItem({ useCustomQty: false, qty: Number(e.target.value) });
                        }
                      }}
                    >
                      {currentMeta.tiers.map((t) => (
                        <option key={t} value={t}>
                          {t.toLocaleString('en-IN')} pcs
                        </option>
                      ))}
                      <option value="custom">Custom quantity</option>
                    </select>
                  </label>

                  {currentItem.useCustomQty && (
                    <label className="field">
                      Enter Custom Quantity (min {currentMeta.minQty})
                      <input
                        inputMode="numeric"
                        value={currentItem.customQty}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^\d]/g, '');
                          updateActiveItem({
                            customQty: val,
                            qty: val ? Number(val) : 0,
                          });
                        }}
                      />
                    </label>
                  )}

                  <label className="field full">
                    Special Customization Requirements
                    <input
                      placeholder="e.g. QR code on back, sequential bill numbers 501–1000, specific corner radius"
                      value={currentItem.specialReq}
                      onChange={(e) => updateActiveItem({ specialReq: e.target.value })}
                    />
                  </label>

                  <label className="field full">
                    Additional Instructions for {currentItem.product}
                    <textarea
                      placeholder="Any extra paper weight, folding, or packing instructions..."
                      value={currentItem.notes}
                      onChange={(e) => updateActiveItem({ notes: e.target.value })}
                    />
                  </label>
                </div>

                {errors.qty && <p className="err">{errors.qty}</p>}
                <div className="bk-step-nav">
                  <button type="button" className="btn btn-ghost" onClick={() => goToStep(0)}>
                    ← Back
                  </button>
                  <div className="bk-nav-right">
                    {currentIdx < items.length - 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setActiveProduct(items[currentIdx + 1].product)}
                      >
                        Next item: {items[currentIdx + 1].product} →
                      </button>
                    )}
                    <button type="button" className="btn btn-primary" onClick={handleNext}>
                      Continue to Design Upload →
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 3: Design Upload */}
            {step === 2 && (
              <section className="bk-panel bk-step-panel" aria-labelledby="bk-des-h">
                <h2 id="bk-des-h">3. Upload artwork &amp; design notes</h2>
                <p className="bk-muted">
                  Attach print-ready files ({ACCEPTED_LABEL}), upload reference inspiration images, or request design assistance.
                </p>

                <label className="bk-check-card">
                  <input
                    type="checkbox"
                    checked={requestDesign}
                    onChange={(e) => setRequestDesign(e.target.checked)}
                  />
                  <div>
                    <strong>Request design assistance from Printss4You</strong>
                    <span>Our designers prepare a print proof for your approval (+{money(DESIGN_FEE)} demo estimate).</span>
                  </div>
                </label>

                <div className="bk-upload-block">
                  <h3>Print artwork files</h3>
                  <label
                    className="bk-drop"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleAddFiles('design', e.dataTransfer.files);
                    }}
                  >
                    <span className="bk-drop-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    </span>
                    <div className="bk-drop-copy">
                      <strong>Drag &amp; drop print files here</strong>
                      <span>Supports {ACCEPTED_LABEL}</span>
                    </div>
                    <span className="bk-drop-btn">Browse files</span>
                    <input
                      id="bk-design-files"
                      name="designFiles"
                      className="sr"
                      type="file"
                      multiple
                      accept={ACCEPTED_FORMATS}
                      onChange={(e) => {
                        handleAddFiles('design', e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <FilePreviewList
                    files={designFiles}
                    onReplace={(id) => triggerReplaceFile('design', id)}
                    onRemove={(id) => handleRemoveFile('design', id)}
                  />
                </div>

                <div className="bk-upload-block">
                  <h3>Reference / inspiration images (optional)</h3>
                  <label
                    className="bk-drop bk-drop-alt"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleAddFiles('ref', e.dataTransfer.files);
                    }}
                  >
                    <span className="bk-drop-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </span>
                    <div className="bk-drop-copy">
                      <strong>Drop sample photos or layout references</strong>
                      <span>PNG, JPG, JPEG, WebP, PDF</span>
                    </div>
                    <span className="bk-drop-btn">Choose images</span>
                    <input
                      id="bk-ref-files"
                      name="refFiles"
                      className="sr"
                      type="file"
                      multiple
                      accept=".png,.jpg,.jpeg,.webp,.pdf"
                      onChange={(e) => {
                        handleAddFiles('ref', e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <FilePreviewList
                    files={refFiles}
                    onReplace={(id) => triggerReplaceFile('ref', id)}
                    onRemove={(id) => handleRemoveFile('ref', id)}
                  />
                </div>

                <label className="field">
                  Design instructions &amp; text to include
                  <textarea
                    placeholder="Business name, phone numbers, logo colours, wording, or layout changes..."
                    value={designNotes}
                    onChange={(e) => setDesignNotes(e.target.value)}
                  />
                </label>

                {errors.design && <p className="err">{errors.design}</p>}
                <div className="bk-step-nav">
                  <button type="button" className="btn btn-ghost" onClick={() => goToStep(1)}>
                    ← Back
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleNext}>
                    Continue to Delivery &amp; Info →
                  </button>
                </div>
              </section>
            )}

            {/* STEP 4: Booking Details & Customer Information */}
            {step === 3 && (
              <section className="bk-panel bk-step-panel" aria-labelledby="bk-info-h">
                <h2 id="bk-info-h">4. Delivery &amp; customer details</h2>

                <h3 className="bk-subhead">Booking &amp; fulfillment details</h3>
                <div className="bk-seg bk-seg-wide">
                  {['Delivery', 'Pickup'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={form.fulfillment === mode ? 'active' : ''}
                      onClick={() => setForm({ ...form, fulfillment: mode })}
                    >
                      {mode === 'Delivery' ? 'All-India Delivery' : 'Self Pickup'}
                    </button>
                  ))}
                </div>

                <div className="fgrid">
                  <label className="field">
                    Preferred {form.fulfillment === 'Delivery' ? 'delivery' : 'pickup'} date
                    <input
                      type="date"
                      min={todayIso}
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                    />
                  </label>

                  <label className="field">
                    Preferred time slot
                    <select
                      value={form.timeSlot}
                      onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </label>

                  {form.fulfillment === 'Delivery' && (
                    <>
                      <div className={`field full${errors.address ? ' bad' : ''}`}>
                        <label htmlFor="bk-addr">Delivery address</label>
                        <textarea
                          id="bk-addr"
                          placeholder="Shop / House no., street, landmark"
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                        />
                        <span className="err">{errors.address}</span>
                      </div>
                      <div className={`field${errors.city ? ' bad' : ''}`}>
                        <label htmlFor="bk-city">City &amp; State</label>
                        <input
                          id="bk-city"
                          placeholder="e.g. New Delhi, Delhi"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                        />
                        <span className="err">{errors.city}</span>
                      </div>
                      <div className={`field${errors.pin ? ' bad' : ''}`}>
                        <label htmlFor="bk-pin">PIN code</label>
                        <input
                          id="bk-pin"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="6-digit PIN"
                          value={form.pin}
                          onChange={(e) => setForm({ ...form, pin: e.target.value })}
                        />
                        <span className="err">{errors.pin}</span>
                      </div>
                    </>
                  )}

                  <div className="field full">
                    <label className="bk-check-card">
                      <input
                        type="checkbox"
                        checked={form.urgent}
                        onChange={(e) => setForm({ ...form, urgent: e.target.checked })}
                      />
                      <div>
                        <strong>Urgent / Priority Order</strong>
                        <span>Flag for fastest available production slot (+25% priority estimate).</span>
                      </div>
                    </label>
                  </div>

                  <label className="field full">
                    Additional delivery notes (optional)
                    <input
                      placeholder="Gate instructions, alternate receiver, event deadline..."
                      value={form.deliveryNotes}
                      onChange={(e) => setForm({ ...form, deliveryNotes: e.target.value })}
                    />
                  </label>
                </div>

                <h3 className="bk-subhead">Customer information</h3>
                <div className="bk-seg bk-seg-wide">
                  {['New customer', 'Existing customer'].map((ct) => (
                    <button
                      key={ct}
                      type="button"
                      className={form.customerType === ct ? 'active' : ''}
                      onClick={() => setForm({ ...form, customerType: ct })}
                    >
                      {ct}
                    </button>
                  ))}
                </div>

                <div className="fgrid">
                  <div className={`field${errors.name ? ' bad' : ''}`}>
                    <label htmlFor="bk-name">Full name *</label>
                    <input
                      id="bk-name"
                      autoComplete="name"
                      placeholder="e.g. Rahul Sharma"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    <span className="err">{errors.name}</span>
                  </div>

                  <div className={`field${errors.phone ? ' bad' : ''}`}>
                    <label htmlFor="bk-phone">Mobile number *</label>
                    <input
                      id="bk-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="10-digit mobile number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                    <span className="err">{errors.phone}</span>
                  </div>

                  <div className={`field${errors.whatsapp ? ' bad' : ''}`}>
                    <label htmlFor="bk-wa">WhatsApp number *</label>
                    <input
                      id="bk-wa"
                      type="tel"
                      disabled={form.sameAsMobile}
                      placeholder="10-digit WhatsApp number"
                      value={form.sameAsMobile ? form.phone : form.whatsapp}
                      onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    />
                    <label className="bk-inline-check">
                      <input
                        type="checkbox"
                        checked={form.sameAsMobile}
                        onChange={(e) => setForm({ ...form, sameAsMobile: e.target.checked })}
                      />
                      Same as mobile number
                    </label>
                    <span className="err">{errors.whatsapp}</span>
                  </div>

                  <div className={`field${errors.email ? ' bad' : ''}`}>
                    <label htmlFor="bk-email">Email address (optional)</label>
                    <input
                      id="bk-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                    <span className="err">{errors.email}</span>
                  </div>

                  <label className="field">
                    Company / Shop name (optional)
                    <input
                      placeholder="Your business or brand name"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                    />
                  </label>

                  <div className={`field${errors.gst ? ' bad' : ''}`}>
                    <label htmlFor="bk-gst">GST number (optional)</label>
                    <input
                      id="bk-gst"
                      maxLength={15}
                      placeholder="15-character GSTIN"
                      value={form.gst}
                      onChange={(e) => setForm({ ...form, gst: e.target.value.toUpperCase() })}
                    />
                    <span className="err">{errors.gst}</span>
                  </div>
                </div>

                <div className="bk-step-nav">
                  <button type="button" className="btn btn-ghost" onClick={() => goToStep(2)}>
                    ← Back
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleNext}>
                    Review Booking →
                  </button>
                </div>
              </section>
            )}

            {/* STEP 5: Order Review & Submission */}
            {step === 4 && (
              <form className="bk-panel bk-step-panel" noValidate onSubmit={handleSubmit}>
                <h2>5. Review &amp; submit booking</h2>
                <p className="bk-muted">
                  Verify your products, design files, and contact details before generating your booking request.
                </p>

                <div className="bk-review-grid">
                  <div className="bk-review-card">
                    <div className="bk-review-head">
                      <h3>Products &amp; customization</h3>
                      <button type="button" onClick={() => goToStep(1)}>
                        Edit
                      </button>
                    </div>
                    <ul className="bk-review-list">
                      {items.map((it) => {
                        const p = PRODUCTS[it.product];
                        const tpls = getMergedTemplatesForProduct(
                          it.product,
                          adminProducts,
                          adminTemplates
                        );
                        const tplName =
                          it.templateId === 'custom-own'
                            ? 'Own artwork'
                            : tpls.find((t) => t.id === it.templateId)?.name || tpls[0].name;
                        const est = estimateItem(it);
                        return (
                          <li key={it.product}>
                            <div>
                              <strong>{it.product}</strong> — {it.qty.toLocaleString('en-IN')} pcs
                              <small>
                                Template: {tplName} · {p.sizes[it.sizeIdx]} · {p.finishes[it.finishIdx]} · {it.color} · {it.printType} · {it.sides} · Finishing: {it.extra}
                                {it.specialReq ? ` · Req: ${it.specialReq}` : ''}
                              </small>
                            </div>
                            <span>{est.quoteRequired ? 'Quotation required' : money(est.amount)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="bk-review-card">
                    <div className="bk-review-head">
                      <h3>Design &amp; uploaded files</h3>
                      <button type="button" onClick={() => goToStep(2)}>
                        Edit
                      </button>
                    </div>
                    <p>
                      <strong>Assistance:</strong>{' '}
                      {requestDesign ? 'Printss4You design assistance requested' : 'Customer print-ready artwork'}
                    </p>
                    <p>
                      <strong>Artwork files:</strong>{' '}
                      {designFiles.map((f) => `${f.name} (${formatSize(f.size)})`).join(', ') || 'None'}
                    </p>
                    <p>
                      <strong>Reference images:</strong>{' '}
                      {refFiles.map((f) => f.name).join(', ') || 'None'}
                    </p>
                    {designNotes.trim() && (
                      <p>
                        <strong>Instructions:</strong> {designNotes.trim()}
                      </p>
                    )}
                  </div>

                  <div className="bk-review-card">
                    <div className="bk-review-head">
                      <h3>Customer &amp; delivery</h3>
                      <button type="button" onClick={() => goToStep(3)}>
                        Edit
                      </button>
                    </div>
                    <p>
                      <strong>Customer:</strong> {form.name} ({form.customerType}) · {form.phone}
                    </p>
                    <p>
                      <strong>WhatsApp:</strong> {form.sameAsMobile ? form.phone : form.whatsapp}
                      {form.email ? ` · ${form.email}` : ''}
                    </p>
                    {form.company && (
                      <p>
                        <strong>Company / GST:</strong> {form.company}
                        {form.gst ? ` (${form.gst})` : ''}
                      </p>
                    )}
                    <p>
                      <strong>Fulfillment:</strong> {form.fulfillment}
                      {form.urgent ? ' · URGENT' : ''} · {form.timeSlot}
                      {form.date ? ` · ${form.date}` : ''}
                    </p>
                    {form.fulfillment === 'Delivery' && (
                      <p>
                        <strong>Address:</strong> {form.address}, {form.city} – {form.pin}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bk-consents">
                  <label className="bk-inline-check">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                    />
                    <span>
                      I agree to the booking terms and understand final pricing &amp; delivery dates are confirmed upon proof approval (no online payment is processed here).
                    </span>
                  </label>
                  {errors.terms && <span className="err">{errors.terms}</span>}

                  <label className="bk-inline-check">
                    <input
                      type="checkbox"
                      checked={agreeContact}
                      onChange={(e) => setAgreeContact(e.target.checked)}
                    />
                    <span>
                      I consent to be contacted by Printss4You via phone, WhatsApp, or email regarding this booking.
                    </span>
                  </label>
                  {errors.contact && <span className="err">{errors.contact}</span>}
                </div>

                <div className="bk-step-nav">
                  <button type="button" className="btn btn-ghost" onClick={() => goToStep(3)}>
                    ← Back
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting booking request…' : 'Submit booking request'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Live Preview (Step 2) + Price Estimate */}
          <aside className="bk-sidebar">
            {step === 1 && currentItem && currentMeta && (
              <LivePrintPreview item={currentItem} meta={currentMeta} />
            )}

            <div className="bk-panel bk-sum" aria-labelledby="bk-sum-h">
              <h2 id="bk-sum-h">Price estimate</h2>
            {!items.length ? (
              <p className="bk-muted">Select at least one product to view an estimate.</p>
            ) : (
              <>
                <ul>
                  {itemEstimates.map(({ item, est }) => {
                    const p = PRODUCTS[item.product];
                    return (
                      <li key={item.product}>
                        <div className="bk-sum-row">
                          <strong>{item.product}</strong>
                          <span>{est.quoteRequired ? 'Quote req.' : money(est.amount)}</span>
                        </div>
                        <small>
                          {item.qty.toLocaleString('en-IN')} pcs · {p.sizes[item.sizeIdx]} · {p.finishes[item.finishIdx]}
                        </small>
                        <div className="bk-sum-actions">
                          {step >= 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveProduct(item.product);
                                if (step !== 1) goToStep(1);
                              }}
                            >
                              Edit
                            </button>
                          )}
                          <button type="button" onClick={() => toggleProduct(item.product)}>
                            Remove
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="bk-breakdown">
                  <div>
                    <span>Printing subtotal</span>
                    <span>{quoteRequired ? '—' : money(printSubtotal)}</span>
                  </div>
                  {customCharges > 0 && (
                    <div>
                      <span>Finishing / customization</span>
                      <span>{money(customCharges)}</span>
                    </div>
                  )}
                  {designCharges > 0 && (
                    <div>
                      <span>Design assistance</span>
                      <span>{money(designCharges)}</span>
                    </div>
                  )}
                  <div>
                    <span>{form.fulfillment === 'Delivery' ? 'Est. delivery' : 'Self pickup'}</span>
                    <span>{deliveryCharges ? money(deliveryCharges) : '₹0'}</span>
                  </div>
                  {urgentCharge > 0 && (
                    <div>
                      <span>Urgent priority (25%)</span>
                      <span>{money(urgentCharge)}</span>
                    </div>
                  )}
                  {discountAmount > 0 && (
                    <div className="bk-disc">
                      <span>Coupon ({appliedCoupon})</span>
                      <span>−{money(discountAmount)}</span>
                    </div>
                  )}
                </div>

                {/* Coupon field */}
                <div className="bk-coupon">
                  <input
                    aria-label="Coupon or discount code"
                    placeholder="Coupon code (try PRINT10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleApplyCoupon}>
                    Apply
                  </button>
                </div>
                {couponMsg && <small className="bk-muted">{couponMsg}</small>}

                <div className="bk-total-box" aria-live="polite">
                  {quoteRequired ? (
                    <div className="bk-quote-stack">
                      <span className="bk-quote-badge">Quotation required</span>
                      <small>
                        Custom sizing, quantity, or bespoke items cannot be auto-calculated. Submit your request for an exact quote.
                      </small>
                    </div>
                  ) : (
                    <>
                      <span>Estimated total</span>
                      <strong className="bk-total">{money(estimatedTotal)}</strong>
                    </>
                  )}
                </div>
              </>
            )}
            <small className="bk-disclaimer">
              Demo estimate only. No online payment is collected. Final pricing and turnaround are confirmed with your proof.
            </small>
            </div>
          </aside>
        </div>
      )}

      {/* Full-width Brand Kit Parcel + Starter Bundles on Step 1 */}
      {!submitted && step === 0 && (
        <ParcelKitBuilder
          selectedItems={items}
          onAddProducts={addProducts}
          onSelectProduct={selectProductFromBundle}
          onAnnounce={setStatus}
        />
      )}

      {/* 10. Bulk Enquiry, Modify/Cancel Request & FAQs */}
      <BookingExtras />
    </div>
  );
}

function referenceSummary(refFiles, notes) {
  const parts = [];
  if (refFiles.length) parts.push(`Reference images: ${refFiles.map((f) => f.name).join(', ')}`);
  if (notes.trim()) parts.push(`Design brief: ${notes.trim()}`);
  return parts.join(' | ') || 'Design brief: None';
}

function FilePreviewList({ files, onReplace, onRemove }) {
  if (!files.length) return null;
  return (
    <ul className="bk-file-list">
      {files.map((f) => (
        <li key={f.id} className="bk-file-item">
          {f.previewUrl ? (
            <img src={f.previewUrl} alt={f.name} className="bk-file-thumb" />
          ) : (
            <span className="bk-file-badge" aria-hidden="true">
              {f.name.split('.').pop()?.toUpperCase().slice(0, 4) || 'FILE'}
            </span>
          )}
          <div className="bk-file-info">
            <strong>{f.name}</strong>
            <span>{formatSize(f.size)}</span>
          </div>
          <div className="bk-file-btns">
            <button type="button" onClick={() => onReplace(f.id)}>
              Replace
            </button>
            <button type="button" onClick={() => onRemove(f.id)}>
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
