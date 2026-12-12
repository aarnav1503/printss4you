import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import {
  clearSessionCookie,
  createSessionToken,
  extractToken,
  requireAdmin,
  setSessionCookie,
  verifyPasscode,
  verifySessionToken,
} from './auth.js';
import { mutateStore, readStore } from './storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.resolve(__dirname, '../.env');

if (fs.existsSync(ENV_PATH) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(ENV_PATH);
  } catch {
    // Ignore optional .env load error
  }
}

const UPLOADS_DIR = path.resolve(__dirname, '../uploads');
const PORT = Number(process.env.PORT || 4000);
const ENQUIRY_STATUSES = ['new', 'contacted', 'quoted', 'converted', 'archived'];
const ORDER_STATUSES = ['Order Placed', 'Design Confirmed', 'Printing', 'Packed', 'Dispatched'];
const COLOR_THEMES = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const TEMPLATE_LAYOUTS = [
  'corner-accent',
  'left-ribbon',
  'classic-frame',
  'round-seal',
  'bold-full',
  'sheet-grid',
  'poster-split',
];
const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;
const VALID_SYMBOLS = new Map([
  ['#a-sticker', '0 0 150 150'],
  ['#a-sticker2', '0 0 150 150'],
  ['#a-card', '0 0 240 140'],
  ['#a-card2', '0 0 240 140'],
  ['#a-wed', '0 0 180 240'],
  ['#a-bill', '0 0 200 240'],
  ['#a-pam', '0 0 200 240'],
  ['#a-poster', '0 0 150 210'],
]);

const app = express();
app.use(express.json({ limit: '4mb' }));
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
app.use('/uploads', express.static(UPLOADS_DIR));

function saveDataUrlImage(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 3 * 1024 * 1024) {
    const err = new Error('Uploaded image must be under 3 MB.');
    err.status = 400;
    throw err;
  }
  const filename = `tpl-${crypto.randomUUID().slice(0, 10)}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

function cleanColor(val, fallback) {
  if (typeof val === 'string' && HEX_COLOR_RE.test(val.trim())) return val.trim();
  return fallback;
}

function sortTemplates(templates = []) {
  return [...templates].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

function cleanString(value, max = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function normalizePhone(raw) {
  return cleanString(raw, 24).replace(/[\s-]/g, '');
}

function isValidIndianPhone(phone) {
  return /^(\+?91)?[6-9]\d{9}$/.test(phone);
}

function formatNum(n) {
  return String(n).padStart(2, '0');
}

function sortProducts(products) {
  return [...products].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

// --- Health & Public Storefront ---

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'printss4you-api' });
});

app.get('/api/storefront', async (_req, res, next) => {
  try {
    const store = await readStore();
    const activeProducts = sortProducts(store.products).filter((p) => p.isActive !== false);
    const activeProductIds = new Set(activeProducts.map((p) => p.id));
    const activeTemplates = sortTemplates(store.templates || []).filter(
      (t) => t.isActive !== false && activeProductIds.has(t.productId)
    );
    res.json({
      settings: store.settings,
      products: activeProducts,
      templates: activeTemplates,
    });
  } catch (err) {
    next(err);
  }
});

// Public quote submission from storefront Contact form
app.post('/api/enquiries', async (req, res, next) => {
  try {
    const name = cleanString(req.body?.name, 120);
    const phone = normalizePhone(req.body?.phone);
    const product = cleanString(req.body?.product, 120);
    const qty = cleanString(req.body?.qty ?? '', 12);
    const message = cleanString(req.body?.message ?? '', 1000);
    const templateId = cleanString(req.body?.templateId ?? '', 80);
    const templateName = cleanString(req.body?.templateName ?? '', 120);

    if (name.length < 2) {
      return res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
    }
    if (!isValidIndianPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    if (!product) {
      return res.status(400).json({ error: 'Please choose a product.' });
    }
    if (qty && !/^\d{1,7}$/.test(qty)) {
      return res.status(400).json({ error: 'Quantity must contain numbers only.' });
    }

    const created = await mutateStore((store) => {
      const nextNum = (store.counters?.enquiry || 1000) + 1;
      store.counters = { ...store.counters, enquiry: nextNum };
      const now = new Date().toISOString();
      const item = {
        id: `enq-${crypto.randomUUID().slice(0, 8)}`,
        enquiryCode: `ENQ-${nextNum}`,
        name,
        phone,
        product,
        qty,
        message,
        templateId,
        templateName,
        status: 'new',
        quotedAmount: '',
        notes: '',
        createdAt: now,
        updatedAt: now,
      };
      store.enquiries.unshift(item);
      return { store, result: item };
    });

    return res.status(201).json({ enquiry: created });
  } catch (err) {
    return next(err);
  }
});

// Public lightweight order tracking endpoint
app.get('/api/orders/track/:orderNumber', async (req, res, next) => {
  try {
    const queryCode = cleanString(req.params.orderNumber, 40).toUpperCase();
    const phoneLast4 = cleanString(req.query.phoneLast4 ?? '', 4);
    const store = await readStore();
    const order = store.orders.find((o) => o.orderNumber.toUpperCase() === queryCode);
    if (!order) {
      return res.status(404).json({ error: 'Order not found. Please check your Order ID.' });
    }
    if (phoneLast4) {
      const digits = (order.customerPhone || '').replace(/\D/g, '');
      if (!digits.endsWith(phoneLast4)) {
        return res.status(404).json({ error: 'Order ID and phone digits did not match.' });
      }
    }

    return res.json({
      order: {
        orderNumber: order.orderNumber,
        customerFirstName: (order.customerName || 'Customer').split(/\s+/)[0],
        city: order.city,
        product: order.product,
        quantity: order.quantity,
        finish: order.finish,
        status: order.status,
        courierName: order.courierName,
        trackingNumber: order.trackingNumber,
        updatedAt: order.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// --- Auth ---

app.post('/api/auth/login', (req, res) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  if (!verifyPasscode(passcode)) {
    return res.status(401).json({ error: 'Invalid admin passcode.' });
  }
  const token = createSessionToken();
  setSessionCookie(res, token);
  return res.json({ authenticated: true });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ authenticated: false });
});

app.get('/api/auth/me', (req, res) => {
  const session = verifySessionToken(extractToken(req));
  res.json({ authenticated: Boolean(session) });
});

// --- Admin Overview ---

app.get('/api/admin/overview', requireAdmin, async (_req, res, next) => {
  try {
    const store = await readStore();
    const newEnquiries = store.enquiries.filter((e) => e.status === 'new').length;
    const activeOrders = store.orders.filter((o) => o.status !== 'Dispatched').length;
    const dispatchedOrders = store.orders.filter((o) => o.status === 'Dispatched').length;
    const activeProducts = store.products.filter((p) => p.isActive !== false).length;

    res.json({
      metrics: {
        totalEnquiries: store.enquiries.length,
        newEnquiries,
        totalOrders: store.orders.length,
        activeOrders,
        dispatchedOrders,
        activeProducts,
      },
      recentEnquiries: store.enquiries.slice(0, 5),
      recentOrders: store.orders.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});

// --- Admin Enquiries ---

app.get('/api/enquiries', requireAdmin, async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ enquiries: store.enquiries });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/enquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const status = req.body?.status;
    if (status !== undefined && !ENQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid enquiry status.' });
    }

    const updated = await mutateStore((store) => {
      const idx = store.enquiries.findIndex((e) => e.id === id);
      if (idx === -1) return { store, result: null };

      const target = store.enquiries[idx];
      const nextItem = {
        ...target,
        ...(status !== undefined ? { status } : {}),
        ...(req.body?.quotedAmount !== undefined
          ? { quotedAmount: cleanString(String(req.body.quotedAmount), 40) }
          : {}),
        ...(req.body?.notes !== undefined
          ? { notes: cleanString(String(req.body.notes), 800) }
          : {}),
        updatedAt: new Date().toISOString(),
      };
      store.enquiries[idx] = nextItem;
      return { store, result: nextItem };
    });

    if (!updated) return res.status(404).json({ error: 'Enquiry not found.' });
    return res.json({ enquiry: updated });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/enquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const removed = await mutateStore((store) => {
      const before = store.enquiries.length;
      store.enquiries = store.enquiries.filter((e) => e.id !== id);
      return { store, result: store.enquiries.length < before };
    });
    if (!removed) return res.status(404).json({ error: 'Enquiry not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

app.post('/api/enquiries/:id/convert', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const converted = await mutateStore((store) => {
      const idx = store.enquiries.findIndex((e) => e.id === id);
      if (idx === -1) return { store, result: null };

      const enq = store.enquiries[idx];
      const nextNum = (store.counters?.order || 1000) + 1;
      store.counters = { ...store.counters, order: nextNum };
      const now = new Date().toISOString();

      const order = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        orderNumber: `P4Y-${nextNum}`,
        customerName: enq.name,
        customerPhone: enq.phone,
        city: cleanString(req.body?.city ?? '', 80),
        product: enq.product,
        quantity: enq.qty || '100',
        finish: cleanString(req.body?.finish ?? 'Standard', 60),
        templateId: enq.templateId || '',
        templateName: enq.templateName || '',
        amount: cleanString(req.body?.amount ?? enq.quotedAmount ?? '', 40),
        status: 'Order Placed',
        courierName: '',
        trackingNumber: '',
        notes: enq.message || enq.notes || '',
        sourceEnquiryId: enq.id,
        createdAt: now,
        updatedAt: now,
      };

      store.orders.unshift(order);
      store.enquiries[idx] = { ...enq, status: 'converted', updatedAt: now };
      return { store, result: { order, enquiry: store.enquiries[idx] } };
    });

    if (!converted) return res.status(404).json({ error: 'Enquiry not found.' });
    return res.status(201).json(converted);
  } catch (err) {
    return next(err);
  }
});

// --- Admin Orders ---

app.get('/api/orders', requireAdmin, async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ orders: store.orders });
  } catch (err) {
    next(err);
  }
});

app.post('/api/orders', requireAdmin, async (req, res, next) => {
  try {
    const customerName = cleanString(req.body?.customerName, 120);
    const customerPhone = normalizePhone(req.body?.customerPhone);
    const product = cleanString(req.body?.product, 120);
    const status = req.body?.status || 'Order Placed';

    if (customerName.length < 2) {
      return res.status(400).json({ error: 'Customer name is required.' });
    }
    if (!product) {
      return res.status(400).json({ error: 'Product is required.' });
    }
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    const order = await mutateStore((store) => {
      const nextNum = (store.counters?.order || 1000) + 1;
      store.counters = { ...store.counters, order: nextNum };
      const now = new Date().toISOString();
      const created = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        orderNumber: `P4Y-${nextNum}`,
        customerName,
        customerPhone,
        city: cleanString(req.body?.city ?? '', 80),
        product,
        quantity: cleanString(String(req.body?.quantity ?? '100'), 20),
        finish: cleanString(req.body?.finish ?? 'Standard', 60),
        amount: cleanString(req.body?.amount ?? '', 40),
        status,
        courierName: cleanString(req.body?.courierName ?? '', 80),
        trackingNumber: cleanString(req.body?.trackingNumber ?? '', 80),
        notes: cleanString(req.body?.notes ?? '', 800),
        sourceEnquiryId: null,
        createdAt: now,
        updatedAt: now,
      };
      store.orders.unshift(created);
      return { store, result: created };
    });

    return res.status(201).json({ order });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/orders/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const status = req.body?.status;
    if (status !== undefined && !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    const updated = await mutateStore((store) => {
      const idx = store.orders.findIndex((o) => o.id === id);
      if (idx === -1) return { store, result: null };

      const target = store.orders[idx];
      const stringFields = [
        ['customerName', 120],
        ['city', 80],
        ['product', 120],
        ['quantity', 20],
        ['finish', 60],
        ['amount', 40],
        ['courierName', 80],
        ['trackingNumber', 80],
        ['notes', 800],
      ];
      const patch = {};
      for (const [field, limit] of stringFields) {
        if (req.body?.[field] !== undefined) {
          patch[field] = cleanString(String(req.body[field]), limit);
        }
      }
      if (req.body?.customerPhone !== undefined) {
        patch.customerPhone = normalizePhone(String(req.body.customerPhone));
      }
      if (status !== undefined) {
        patch.status = status;
      }

      const nextOrder = { ...target, ...patch, updatedAt: new Date().toISOString() };
      store.orders[idx] = nextOrder;
      return { store, result: nextOrder };
    });

    if (!updated) return res.status(404).json({ error: 'Order not found.' });
    return res.json({ order: updated });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/orders/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const removed = await mutateStore((store) => {
      const before = store.orders.length;
      store.orders = store.orders.filter((o) => o.id !== id);
      return { store, result: store.orders.length < before };
    });
    if (!removed) return res.status(404).json({ error: 'Order not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// --- Admin Products & Services ---

app.get('/api/products', requireAdmin, async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ products: sortProducts(store.products) });
  } catch (err) {
    next(err);
  }
});

app.post('/api/products', requireAdmin, async (req, res, next) => {
  try {
    const title = cleanString(req.body?.title, 80);
    const description = cleanString(req.body?.description, 320);
    if (title.length < 2) {
      return res.status(400).json({ error: 'Product title is required.' });
    }
    const symbolId = VALID_SYMBOLS.has(req.body?.symbolId) ? req.body.symbolId : '#a-sticker';
    const className = COLOR_THEMES.includes(req.body?.className) ? req.body.className : 'c1';

    const created = await mutateStore((store) => {
      const maxOrder = store.products.reduce((m, p) => Math.max(m, p.sortOrder || 0), 0);
      const nextOrder = Number.isFinite(Number(req.body?.sortOrder))
        ? Number(req.body.sortOrder)
        : maxOrder + 1;
      const product = {
        id: `prod-${crypto.randomUUID().slice(0, 8)}`,
        num: formatNum(store.products.length + 1),
        className,
        symbolId,
        viewBox: VALID_SYMBOLS.get(symbolId),
        svgWidth: symbolId === '#a-card' || symbolId === '#a-card2' ? '260px' : symbolId === '#a-sticker' || symbolId === '#a-sticker2' ? '170px' : '',
        title,
        description: description || 'Custom printed to your exact specifications.',
        pickValue: cleanString(req.body?.pickValue || title, 80),
        startingPrice: cleanString(req.body?.startingPrice ?? '', 30),
        moq: cleanString(req.body?.moq ?? '', 30),
        isActive: req.body?.isActive !== false,
        sortOrder: nextOrder,
      };
      store.products.push(product);
      store.products = sortProducts(store.products).map((p, idx) => ({
        ...p,
        num: formatNum(idx + 1),
      }));
      return { store, result: store.products.find((p) => p.id === product.id) };
    });

    return res.status(201).json({ product: created });
  } catch (err) {
    return next(err);
  }
});

app.patch('/api/products/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await mutateStore((store) => {
      const idx = store.products.findIndex((p) => p.id === id);
      if (idx === -1) return { store, result: null };

      const target = store.products[idx];
      const symbolId = VALID_SYMBOLS.has(req.body?.symbolId) ? req.body.symbolId : target.symbolId;
      const className = COLOR_THEMES.includes(req.body?.className)
        ? req.body.className
        : target.className;

      const nextTitle =
        req.body?.title !== undefined ? cleanString(String(req.body.title), 80) : target.title;

      const nextProd = {
        ...target,
        title: nextTitle || target.title,
        description:
          req.body?.description !== undefined
            ? cleanString(String(req.body.description), 320)
            : target.description,
        pickValue:
          req.body?.pickValue !== undefined
            ? cleanString(String(req.body.pickValue), 80) || nextTitle
            : target.pickValue,
        startingPrice:
          req.body?.startingPrice !== undefined
            ? cleanString(String(req.body.startingPrice), 30)
            : target.startingPrice,
        moq:
          req.body?.moq !== undefined ? cleanString(String(req.body.moq), 30) : target.moq,
        isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : target.isActive,
        sortOrder:
          req.body?.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))
            ? Number(req.body.sortOrder)
            : target.sortOrder,
        className,
        symbolId,
        viewBox: VALID_SYMBOLS.get(symbolId) || target.viewBox,
      };

      store.products[idx] = nextProd;
      store.products = sortProducts(store.products).map((p, i) => ({
        ...p,
        num: formatNum(i + 1),
      }));
      return { store, result: store.products.find((p) => p.id === id) };
    });

    if (!updated) return res.status(404).json({ error: 'Product not found.' });
    return res.json({ product: updated });
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/products/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const removed = await mutateStore((store) => {
      const before = store.products.length;
      store.products = sortProducts(store.products.filter((p) => p.id !== id)).map((p, i) => ({
        ...p,
        num: formatNum(i + 1),
      }));
      store.templates = (store.templates || []).filter((t) => t.productId !== id);
      return { store, result: store.products.length < before };
    });
    if (!removed) return res.status(404).json({ error: 'Product not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// --- Admin Templates ---

app.get('/api/templates', requireAdmin, async (req, res, next) => {
  try {
    const store = await readStore();
    const productId = cleanString(String(req.query.productId ?? ''), 80);
    let list = sortTemplates(store.templates || []);
    if (productId) {
      list = list.filter((t) => t.productId === productId);
    }
    res.json({ templates: list });
  } catch (err) {
    next(err);
  }
});

app.post('/api/templates', requireAdmin, async (req, res, next) => {
  try {
    const productId = cleanString(req.body?.productId, 80);
    const name = cleanString(req.body?.name, 80);
    if (!productId) return res.status(400).json({ error: 'Please select a product.' });
    if (name.length < 2) return res.status(400).json({ error: 'Template name is required.' });

    let imageUrl = '';
    if (typeof req.body?.imageData === 'string' && req.body.imageData.startsWith('data:image/')) {
      imageUrl = saveDataUrlImage(req.body.imageData) || '';
    } else if (typeof req.body?.imageUrl === 'string') {
      imageUrl = cleanString(req.body.imageUrl, 300);
    }

    const layout = TEMPLATE_LAYOUTS.includes(req.body?.layout)
      ? req.body.layout
      : 'corner-accent';

    const created = await mutateStore((store) => {
      const exists = store.products.some((p) => p.id === productId);
      if (!exists) {
        const err = new Error('Selected product does not exist.');
        err.status = 400;
        throw err;
      }
      const list = store.templates || [];
      const siblingMax = list
        .filter((t) => t.productId === productId)
        .reduce((m, t) => Math.max(m, t.sortOrder || 0), 0);

      const item = {
        id: `tpl-${crypto.randomUUID().slice(0, 8)}`,
        productId,
        name,
        badge: cleanString(req.body?.badge ?? '', 30),
        layout,
        bgColor: cleanColor(req.body?.bgColor, '#FFFFFF'),
        accentColor: cleanColor(req.body?.accentColor, '#E6177F'),
        textColor: cleanColor(req.body?.textColor, '#16163A'),
        sampleTitle: cleanString(req.body?.sampleTitle ?? '', 80) || name,
        sampleSubtitle: cleanString(req.body?.sampleSubtitle ?? '', 120),
        sampleFooter: cleanString(req.body?.sampleFooter ?? '', 120),
        imageUrl,
        isActive: req.body?.isActive !== false,
        sortOrder: Number.isFinite(Number(req.body?.sortOrder))
          ? Number(req.body.sortOrder)
          : siblingMax + 1,
      };
      store.templates = [...list, item];
      return { store, result: item };
    });

    return res.status(201).json({ template: created });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    return next(err);
  }
});

app.patch('/api/templates/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    let uploadedUrl = null;
    if (typeof req.body?.imageData === 'string' && req.body.imageData.startsWith('data:image/')) {
      uploadedUrl = saveDataUrlImage(req.body.imageData);
    }

    const updated = await mutateStore((store) => {
      const list = store.templates || [];
      const idx = list.findIndex((t) => t.id === id);
      if (idx === -1) return { store, result: null };

      const target = list[idx];
      const nextLayout = TEMPLATE_LAYOUTS.includes(req.body?.layout)
        ? req.body.layout
        : target.layout;
      const nextProductId =
        req.body?.productId !== undefined
          ? cleanString(String(req.body.productId), 80)
          : target.productId;

      if (!store.products.some((p) => p.id === nextProductId)) {
        const err = new Error('Selected product does not exist.');
        err.status = 400;
        throw err;
      }

      const nextTpl = {
        ...target,
        productId: nextProductId,
        name:
          req.body?.name !== undefined
            ? cleanString(String(req.body.name), 80) || target.name
            : target.name,
        badge:
          req.body?.badge !== undefined ? cleanString(String(req.body.badge), 30) : target.badge,
        layout: nextLayout,
        bgColor: cleanColor(req.body?.bgColor, target.bgColor),
        accentColor: cleanColor(req.body?.accentColor, target.accentColor),
        textColor: cleanColor(req.body?.textColor, target.textColor),
        sampleTitle:
          req.body?.sampleTitle !== undefined
            ? cleanString(String(req.body.sampleTitle), 80)
            : target.sampleTitle,
        sampleSubtitle:
          req.body?.sampleSubtitle !== undefined
            ? cleanString(String(req.body.sampleSubtitle), 120)
            : target.sampleSubtitle,
        sampleFooter:
          req.body?.sampleFooter !== undefined
            ? cleanString(String(req.body.sampleFooter), 120)
            : target.sampleFooter,
        imageUrl:
          uploadedUrl !== null
            ? uploadedUrl
            : req.body?.imageUrl !== undefined
            ? cleanString(String(req.body.imageUrl), 300)
            : target.imageUrl,
        isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : target.isActive,
        sortOrder:
          req.body?.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))
            ? Number(req.body.sortOrder)
            : target.sortOrder,
      };
      list[idx] = nextTpl;
      store.templates = list;
      return { store, result: nextTpl };
    });

    if (!updated) return res.status(404).json({ error: 'Template not found.' });
    return res.json({ template: updated });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    return next(err);
  }
});

app.delete('/api/templates/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const removed = await mutateStore((store) => {
      const list = store.templates || [];
      const before = list.length;
      store.templates = list.filter((t) => t.id !== id);
      return { store, result: store.templates.length < before };
    });
    if (!removed) return res.status(404).json({ error: 'Template not found.' });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// --- Admin Settings ---

app.get('/api/settings', requireAdmin, async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ settings: store.settings });
  } catch (err) {
    next(err);
  }
});

app.put('/api/settings', requireAdmin, async (req, res, next) => {
  try {
    const allowed = [
      ['announcementText', 160],
      ['phoneDisplay', 30],
      ['phoneHref', 40],
      ['whatsappNumber', 20],
      ['email', 120],
      ['instagramUrl', 200],
      ['youtubeUrl', 200],
      ['deliveryNote', 160],
    ];

    const settings = await mutateStore((store) => {
      const next = { ...store.settings };
      for (const [field, limit] of allowed) {
        if (req.body?.[field] !== undefined) {
          next[field] = cleanString(String(req.body[field]), limit);
        }
      }
      store.settings = next;
      return { store, result: next };
    });

    return res.json({ settings });
  } catch (err) {
    return next(err);
  }
});

// Serve built frontend in production
const DIST_DIR = path.resolve(__dirname, '../../frontend/dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Printss4You API listening on http://localhost:${PORT}`);
});
