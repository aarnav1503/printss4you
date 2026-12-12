const STORE_KEY = 'printss4you_demo_store_v1';
const AUTH_KEY = 'printss4you_demo_auth_v1';
const DEMO_PASSCODE = 'printss4you-admin';

const ENQUIRY_STATUSES = ['new', 'contacted', 'quoted', 'converted', 'archived'];
const ORDER_STATUSES = ['Order Placed', 'Design Confirmed', 'Printing', 'Packed', 'Dispatched'];
const COLOR_THEMES = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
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

export function createInitialDemoStore() {
  const now = new Date().toISOString();
  return {
    settings: {
      announcementText: 'All-over-India delivery available',
      phoneDisplay: '98219 11674',
      phoneHref: 'tel:+919821911674',
      whatsappNumber: '919821911674',
      email: 'printss4you@gmail.com',
      instagramUrl: 'https://www.instagram.com/printss4you/',
      youtubeUrl: 'https://www.youtube.com/@printss4you',
      deliveryNote: 'Delivery available all over India',
    },
    products: [
      {
        id: 'prod-stickers',
        num: '01',
        className: 'c1',
        symbolId: '#a-sticker',
        viewBox: '0 0 150 150',
        svgWidth: '170px',
        title: 'Stickers',
        description:
          'Fun, eye-catching stickers for gifting, branding, packaging and thank-you notes.',
        pickValue: 'Stickers',
        startingPrice: '₹350',
        moq: '100 pcs',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'prod-visiting-cards',
        num: '02',
        className: 'c2',
        symbolId: '#a-card',
        viewBox: '0 0 240 140',
        svgWidth: '260px',
        title: 'Visiting cards',
        description:
          'Make a sharp first impression with cards that carry your name and your business.',
        pickValue: 'Visiting cards',
        startingPrice: '₹499',
        moq: '100 pcs',
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'prod-wedding-cards',
        num: '03',
        className: 'c3',
        symbolId: '#a-wed',
        viewBox: '0 0 180 240',
        svgWidth: '',
        title: 'Wedding cards',
        description:
          'Invitations with a rich, celebratory feel for the most important day.',
        pickValue: 'Wedding cards',
        startingPrice: '₹1,200',
        moq: '100 pcs',
        isActive: true,
        sortOrder: 3,
      },
      {
        id: 'prod-bill-books',
        num: '04',
        className: 'c4',
        symbolId: '#a-bill',
        viewBox: '0 0 200 240',
        svgWidth: '',
        title: 'Bill books',
        description:
          'Neat, numbered bill books for shops and businesses of every size.',
        pickValue: 'Bill books',
        startingPrice: '₹650',
        moq: '5 books',
        isActive: true,
        sortOrder: 4,
      },
      {
        id: 'prod-pamphlets',
        num: '05',
        className: 'c5',
        symbolId: '#a-pam',
        viewBox: '0 0 200 240',
        svgWidth: '',
        title: 'Pamphlets',
        description:
          'Flyers and pamphlets that spread the word about your offer or event.',
        pickValue: 'Pamphlets',
        startingPrice: '₹899',
        moq: '500 pcs',
        isActive: true,
        sortOrder: 5,
      },
      {
        id: 'prod-banners',
        num: '06',
        className: 'c6',
        symbolId: '#a-poster',
        viewBox: '0 0 150 210',
        svgWidth: '',
        title: 'Banners & posters',
        description:
          'Big, bold banners and posters to make your shopfront impossible to miss.',
        pickValue: 'Banners & posters',
        startingPrice: '₹250',
        moq: '1 pc',
        isActive: true,
        sortOrder: 6,
      },
    ],
    templates: [
      {
        id: 'tpl-stk-thankyou',
        productId: 'prod-stickers',
        name: 'Thank You Seal',
        badge: 'Bestseller',
        layout: 'round-seal',
        bgColor: '#FFFDF7',
        accentColor: '#E6177F',
        textColor: '#16163A',
        sampleTitle: 'Thank You!',
        sampleSubtitle: 'For supporting our small business',
        sampleFooter: '@yourbrand',
        imageUrl: '',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'tpl-stk-kraft',
        productId: 'prod-stickers',
        name: 'Boutique Kraft Ring',
        badge: 'Packaging',
        layout: 'classic-frame',
        bgColor: '#F5E6CC',
        accentColor: '#6D4322',
        textColor: '#2D1A0B',
        sampleTitle: 'HANDMADE',
        sampleSubtitle: 'Crafted with love · 100% Natural',
        sampleFooter: 'DELHI · INDIA',
        imageUrl: '',
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'tpl-stk-cmyk',
        productId: 'prod-stickers',
        name: 'CMYK Pop Brand',
        badge: 'Bold',
        layout: 'bold-full',
        bgColor: '#FFC21A',
        accentColor: '#16163A',
        textColor: '#16163A',
        sampleTitle: 'YOUR LOGO',
        sampleSubtitle: 'Freshly Packed For You',
        sampleFooter: 'SCAN & FOLLOW',
        imageUrl: '',
        isActive: true,
        sortOrder: 3,
      },
      {
        id: 'tpl-card-cmyk',
        productId: 'prod-visiting-cards',
        name: 'CMYK Corner Studio',
        badge: 'Popular',
        layout: 'corner-accent',
        bgColor: '#FFFFFF',
        accentColor: '#E6177F',
        textColor: '#16163A',
        sampleTitle: 'Aarav Sharma',
        sampleSubtitle: 'Founder · Studio Craft',
        sampleFooter: '+91 98219 11674 · New Delhi',
        imageUrl: '',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'tpl-card-darkgold',
        productId: 'prod-visiting-cards',
        name: 'Midnight Matte & Gold',
        badge: 'Premium',
        layout: 'left-ribbon',
        bgColor: '#16163A',
        accentColor: '#FFC21A',
        textColor: '#FFFFFF',
        sampleTitle: 'Vikram Kapoor',
        sampleSubtitle: 'Architect & Interior Lead',
        sampleFooter: 'kapoorstudio.in · 98765 43210',
        imageUrl: '',
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'tpl-card-minimal',
        productId: 'prod-visiting-cards',
        name: 'Clean Cyan Stripe',
        badge: 'Minimal',
        layout: 'left-ribbon',
        bgColor: '#F8FBFF',
        accentColor: '#12A4DC',
        textColor: '#16163A',
        sampleTitle: 'Dr. Neha Gupta',
        sampleSubtitle: 'Dental Care & Aesthetics',
        sampleFooter: 'Appointments: 98112 23344',
        imageUrl: '',
        isActive: true,
        sortOrder: 3,
      },
      {
        id: 'tpl-wed-royal',
        productId: 'prod-wedding-cards',
        name: 'Royal Maroon & Gold',
        badge: 'Traditional',
        layout: 'classic-frame',
        bgColor: '#6D102A',
        accentColor: '#F3C65F',
        textColor: '#FFF7E6',
        sampleTitle: 'Rohan & Meera',
        sampleSubtitle: 'Request the honour of your presence',
        sampleFooter: '18 December · Udaipur',
        imageUrl: '',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'tpl-wed-pastel',
        productId: 'prod-wedding-cards',
        name: 'Blush Floral Minimal',
        badge: 'Modern',
        layout: 'classic-frame',
        bgColor: '#FFF4F6',
        accentColor: '#D6457A',
        textColor: '#3A1828',
        sampleTitle: 'Kabir & Tara',
        sampleSubtitle: 'Together with their families',
        sampleFooter: 'Save the Date · Jaipur',
        imageUrl: '',
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'tpl-bill-blue',
        productId: 'prod-bill-books',
        name: 'Classic Shop Invoice',
        badge: '2-Ply Carbon',
        layout: 'sheet-grid',
        bgColor: '#FFFFFF',
        accentColor: '#1F3A9E',
        textColor: '#16163A',
        sampleTitle: 'SHARMA TRADERS',
        sampleSubtitle: 'GSTIN · Tax Invoice / Cash Memo',
        sampleFooter: 'Serial No. 001 – 100 · Ph: 98219 11674',
        imageUrl: '',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'tpl-bill-green',
        productId: 'prod-bill-books',
        name: 'Boutique Order Slip',
        badge: 'Numbered',
        layout: 'sheet-grid',
        bgColor: '#F6FCF8',
        accentColor: '#1E9150',
        textColor: '#143822',
        sampleTitle: 'BLOOM BAKERY',
        sampleSubtitle: 'Order & Delivery Challan',
        sampleFooter: 'Thank you for ordering with us!',
        imageUrl: '',
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'tpl-pam-promo',
        productId: 'prod-pamphlets',
        name: 'Bright Offer Flyer',
        badge: 'A5 Glossy',
        layout: 'poster-split',
        bgColor: '#FFFBF4',
        accentColor: '#F57A1F',
        textColor: '#16163A',
        sampleTitle: 'GRAND OPENING',
        sampleSubtitle: 'Flat 20% Off This Weekend Only',
        sampleFooter: 'Visit Main Market · Call 98219 11674',
        imageUrl: '',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'tpl-pam-corporate',
        productId: 'prod-pamphlets',
        name: 'Corporate Service Sheet',
        badge: '170 GSM',
        layout: 'corner-accent',
        bgColor: '#FFFFFF',
        accentColor: '#1F3A9E',
        textColor: '#16163A',
        sampleTitle: 'GROW YOUR BUSINESS',
        sampleSubtitle: 'Custom Branding & Packaging Kits',
        sampleFooter: 'All-India Delivery Available',
        imageUrl: '',
        isActive: true,
        sortOrder: 2,
      },
      {
        id: 'tpl-ban-sale',
        productId: 'prod-banners',
        name: 'Shopfront Mega Banner',
        badge: 'Flex / Vinyl',
        layout: 'poster-split',
        bgColor: '#16163A',
        accentColor: '#FFC21A',
        textColor: '#FFFFFF',
        sampleTitle: 'FESTIVE MEGA SALE',
        sampleSubtitle: 'Up to 40% Off · New Collection',
        sampleFooter: 'Shop No. 14 · Open All Days',
        imageUrl: '',
        isActive: true,
        sortOrder: 1,
      },
      {
        id: 'tpl-ban-event',
        productId: 'prod-banners',
        name: 'Event Backdrop Poster',
        badge: 'Matte Poster',
        layout: 'bold-full',
        bgColor: '#E6177F',
        accentColor: '#FFC21A',
        textColor: '#FFFFFF',
        sampleTitle: 'CELEBRATE WITH US',
        sampleSubtitle: 'Live Music · Food · Pop-Up Stalls',
        sampleFooter: 'This Sunday · 5 PM Onwards',
        imageUrl: '',
        isActive: true,
        sortOrder: 2,
      },
    ],
    enquiries: [
      {
        id: 'enq-seed-1',
        enquiryCode: 'ENQ-1001',
        name: 'Ananya Verma',
        phone: '9811223344',
        product: 'Stickers',
        qty: '300',
        message: 'Round 2-inch matte logo stickers for bakery boxes, Delhi delivery.',
        templateId: '',
        templateName: '',
        status: 'new',
        quotedAmount: '',
        notes: '',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'enq-seed-2',
        enquiryCode: 'ENQ-1002',
        name: 'Rohan Malhotra',
        phone: '9876543210',
        product: 'Visiting cards',
        qty: '500',
        message: '350 GSM matte laminated both-side cards with QR code.',
        templateId: '',
        templateName: '',
        status: 'quoted',
        quotedAmount: '₹950',
        notes: 'Sent sample proof on WhatsApp',
        createdAt: now,
        updatedAt: now,
      },
    ],
    orders: [
      {
        id: 'ord-seed-1',
        orderNumber: 'P4Y-1001',
        customerName: 'Kavya Boutique',
        customerPhone: '9899001122',
        city: 'Jaipur, RJ',
        product: 'Stickers',
        quantity: '500',
        finish: 'Matte Vinyl',
        amount: '₹999',
        status: 'Printing',
        courierName: 'Delhivery',
        trackingNumber: '',
        notes: 'Pink & gold foil-style round labels',
        sourceEnquiryId: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
    counters: {
      enquiry: 1002,
      order: 1001,
    },
  };
}

let memoryStore = null;

function readDemoStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.templates)) {
        memoryStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback to in-memory seed
  }
  if (!memoryStore) {
    memoryStore = createInitialDemoStore();
    writeDemoStore(memoryStore);
  }
  return memoryStore;
}

function writeDemoStore(store) {
  memoryStore = store;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota issues in memory-only fallback
  }
}

function isDemoAuthed() {
  try {
    return localStorage.getItem(AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

function setDemoAuthed(val) {
  try {
    if (val) localStorage.setItem(AUTH_KEY, '1');
    else localStorage.removeItem(AUTH_KEY);
  } catch {
    // Ignore storage error
  }
}

function cleanStr(val, max = 500) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

function genId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function sortByOrder(list = []) {
  return [...list].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

function fail(status, message) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

/**
 * Execute an API route locally in the browser against localStorage demo data.
 */
export async function handleDemoRequest(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body || {};
  const parsed = new URL(url, 'http://local');
  const pathname = parsed.pathname;

  // Public storefront
  if (pathname === '/api/storefront' && method === 'GET') {
    const store = readDemoStore();
    const activeProducts = sortByOrder(store.products).filter((p) => p.isActive !== false);
    const activeIds = new Set(activeProducts.map((p) => p.id));
    const activeTemplates = sortByOrder(store.templates).filter(
      (t) => t.isActive !== false && activeIds.has(t.productId)
    );
    return { settings: store.settings, products: activeProducts, templates: activeTemplates };
  }

  // Public enquiry submission
  if (pathname === '/api/enquiries' && method === 'POST') {
    const name = cleanStr(body.name, 120);
    const phone = cleanStr(body.phone, 24).replace(/[\s-]/g, '');
    const product = cleanStr(body.product, 120);
    const qty = cleanStr(String(body.qty ?? ''), 12);
    const message = cleanStr(body.message ?? '', 1000);
    if (name.length < 2) fail(400, 'Please enter your name (at least 2 characters).');
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone)) {
      fail(400, 'Please enter a valid 10-digit Indian mobile number.');
    }
    if (!product) fail(400, 'Please choose a product.');

    const store = readDemoStore();
    const nextNum = (store.counters?.enquiry || 1000) + 1;
    store.counters = { ...store.counters, enquiry: nextNum };
    const now = new Date().toISOString();
    const enquiry = {
      id: genId('enq'),
      enquiryCode: `ENQ-${nextNum}`,
      name,
      phone,
      product,
      qty,
      message,
      templateId: cleanStr(body.templateId ?? '', 80),
      templateName: cleanStr(body.templateName ?? '', 120),
      status: 'new',
      quotedAmount: '',
      notes: '',
      createdAt: now,
      updatedAt: now,
    };
    store.enquiries.unshift(enquiry);
    writeDemoStore(store);
    return { enquiry };
  }

  // Public order tracker
  if (pathname.startsWith('/api/orders/track/') && method === 'GET') {
    const code = decodeURIComponent(pathname.replace('/api/orders/track/', '')).trim().toUpperCase();
    const phoneLast4 = (parsed.searchParams.get('phoneLast4') || '').trim();
    const store = readDemoStore();
    const order = store.orders.find((o) => o.orderNumber.toUpperCase() === code);
    if (!order) fail(404, 'Order not found. Please check your Order ID.');
    if (phoneLast4 && !(order.customerPhone || '').replace(/\D/g, '').endsWith(phoneLast4)) {
      fail(404, 'Order ID and phone digits did not match.');
    }
    return {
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
    };
  }

  // Auth
  if (pathname === '/api/auth/me' && method === 'GET') {
    return { authenticated: isDemoAuthed() };
  }
  if (pathname === '/api/auth/login' && method === 'POST') {
    if (body.passcode !== DEMO_PASSCODE) fail(401, 'Invalid admin passcode.');
    setDemoAuthed(true);
    return { authenticated: true };
  }
  if (pathname === '/api/auth/logout' && method === 'POST') {
    setDemoAuthed(false);
    return { authenticated: false };
  }

  // Protected admin routes
  if (!isDemoAuthed()) fail(401, 'Admin authentication required.');
  const store = readDemoStore();

  // Enquiries admin
  if (pathname === '/api/enquiries' && method === 'GET') {
    return { enquiries: store.enquiries };
  }
  if (pathname.startsWith('/api/enquiries/') && pathname.endsWith('/convert') && method === 'POST') {
    const id = pathname.split('/')[3];
    const idx = store.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) fail(404, 'Enquiry not found.');
    const enq = store.enquiries[idx];
    const nextNum = (store.counters?.order || 1000) + 1;
    store.counters = { ...store.counters, order: nextNum };
    const now = new Date().toISOString();
    const order = {
      id: genId('ord'),
      orderNumber: `P4Y-${nextNum}`,
      customerName: enq.name,
      customerPhone: enq.phone,
      city: cleanStr(body.city ?? '', 80),
      product: enq.product,
      quantity: enq.qty || '100',
      finish: cleanStr(body.finish ?? 'Standard', 60),
      templateId: enq.templateId || '',
      templateName: enq.templateName || '',
      amount: cleanStr(body.amount ?? enq.quotedAmount ?? '', 40),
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
    writeDemoStore(store);
    return { order, enquiry: store.enquiries[idx] };
  }
  if (pathname.startsWith('/api/enquiries/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const idx = store.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) fail(404, 'Enquiry not found.');
    if (body.status !== undefined && !ENQUIRY_STATUSES.includes(body.status)) {
      fail(400, 'Invalid enquiry status.');
    }
    const next = {
      ...store.enquiries[idx],
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.quotedAmount !== undefined ? { quotedAmount: cleanStr(String(body.quotedAmount), 40) } : {}),
      ...(body.notes !== undefined ? { notes: cleanStr(String(body.notes), 800) } : {}),
      updatedAt: new Date().toISOString(),
    };
    store.enquiries[idx] = next;
    writeDemoStore(store);
    return { enquiry: next };
  }
  if (pathname.startsWith('/api/enquiries/') && method === 'DELETE') {
    const id = pathname.split('/')[3];
    store.enquiries = store.enquiries.filter((e) => e.id !== id);
    writeDemoStore(store);
    return { deleted: true };
  }

  // Orders admin
  if (pathname === '/api/orders' && method === 'GET') {
    return { orders: store.orders };
  }
  if (pathname === '/api/orders' && method === 'POST') {
    const customerName = cleanStr(body.customerName, 120);
    const product = cleanStr(body.product, 120);
    const status = body.status || 'Order Placed';
    if (customerName.length < 2) fail(400, 'Customer name is required.');
    if (!product) fail(400, 'Product is required.');
    if (!ORDER_STATUSES.includes(status)) fail(400, 'Invalid order status.');
    const nextNum = (store.counters?.order || 1000) + 1;
    store.counters = { ...store.counters, order: nextNum };
    const now = new Date().toISOString();
    const order = {
      id: genId('ord'),
      orderNumber: `P4Y-${nextNum}`,
      customerName,
      customerPhone: cleanStr(body.customerPhone ?? '', 24),
      city: cleanStr(body.city ?? '', 80),
      product,
      quantity: cleanStr(String(body.quantity ?? '100'), 20),
      finish: cleanStr(body.finish ?? 'Standard', 60),
      amount: cleanStr(body.amount ?? '', 40),
      status,
      courierName: cleanStr(body.courierName ?? '', 80),
      trackingNumber: cleanStr(body.trackingNumber ?? '', 80),
      notes: cleanStr(body.notes ?? '', 800),
      sourceEnquiryId: null,
      createdAt: now,
      updatedAt: now,
    };
    store.orders.unshift(order);
    writeDemoStore(store);
    return { order };
  }
  if (pathname.startsWith('/api/orders/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) fail(404, 'Order not found.');
    if (body.status !== undefined && !ORDER_STATUSES.includes(body.status)) {
      fail(400, 'Invalid order status.');
    }
    const next = { ...store.orders[idx], ...body, updatedAt: new Date().toISOString() };
    store.orders[idx] = next;
    writeDemoStore(store);
    return { order: next };
  }
  if (pathname.startsWith('/api/orders/') && method === 'DELETE') {
    const id = pathname.split('/')[3];
    store.orders = store.orders.filter((o) => o.id !== id);
    writeDemoStore(store);
    return { deleted: true };
  }

  // Products admin
  if (pathname === '/api/products' && method === 'GET') {
    return { products: sortByOrder(store.products) };
  }
  if (pathname === '/api/products' && method === 'POST') {
    const title = cleanStr(body.title, 80);
    if (title.length < 2) fail(400, 'Product title is required.');
    const symbolId = VALID_SYMBOLS.has(body.symbolId) ? body.symbolId : '#a-sticker';
    const className = COLOR_THEMES.includes(body.className) ? body.className : 'c1';
    const maxOrder = store.products.reduce((m, p) => Math.max(m, p.sortOrder || 0), 0);
    const product = {
      id: genId('prod'),
      num: '01',
      className,
      symbolId,
      viewBox: VALID_SYMBOLS.get(symbolId),
      svgWidth: symbolId.includes('card') ? '260px' : symbolId.includes('sticker') ? '170px' : '',
      title,
      description: cleanStr(body.description, 320) || 'Custom printed to your exact specifications.',
      pickValue: cleanStr(body.pickValue || title, 80),
      startingPrice: cleanStr(body.startingPrice ?? '', 30),
      moq: cleanStr(body.moq ?? '', 30),
      isActive: body.isActive !== false,
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : maxOrder + 1,
    };
    store.products = sortByOrder([...store.products, product]).map((p, i) => ({
      ...p,
      num: String(i + 1).padStart(2, '0'),
    }));
    writeDemoStore(store);
    return { product: store.products.find((p) => p.id === product.id) };
  }
  if (pathname.startsWith('/api/products/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) fail(404, 'Product not found.');
    const target = store.products[idx];
    const symbolId = VALID_SYMBOLS.has(body.symbolId) ? body.symbolId : target.symbolId;
    store.products[idx] = {
      ...target,
      ...body,
      symbolId,
      viewBox: VALID_SYMBOLS.get(symbolId) || target.viewBox,
      className: COLOR_THEMES.includes(body.className) ? body.className : target.className,
    };
    store.products = sortByOrder(store.products).map((p, i) => ({
      ...p,
      num: String(i + 1).padStart(2, '0'),
    }));
    writeDemoStore(store);
    return { product: store.products.find((p) => p.id === id) };
  }
  if (pathname.startsWith('/api/products/') && method === 'DELETE') {
    const id = pathname.split('/')[3];
    store.products = sortByOrder(store.products.filter((p) => p.id !== id)).map((p, i) => ({
      ...p,
      num: String(i + 1).padStart(2, '0'),
    }));
    store.templates = store.templates.filter((t) => t.productId !== id);
    writeDemoStore(store);
    return { deleted: true };
  }

  // Templates admin
  if (pathname === '/api/templates' && method === 'GET') {
    const productId = parsed.searchParams.get('productId') || '';
    let list = sortByOrder(store.templates);
    if (productId) list = list.filter((t) => t.productId === productId);
    return { templates: list };
  }
  if (pathname === '/api/templates' && method === 'POST') {
    const productId = cleanStr(body.productId, 80);
    const name = cleanStr(body.name, 80);
    if (!productId) fail(400, 'Please select a product.');
    if (name.length < 2) fail(400, 'Template name is required.');
    const item = {
      id: genId('tpl'),
      productId,
      name,
      badge: cleanStr(body.badge ?? '', 30),
      layout: cleanStr(body.layout || 'corner-accent', 40),
      bgColor: body.bgColor || '#FFFFFF',
      accentColor: body.accentColor || '#E6177F',
      textColor: body.textColor || '#16163A',
      sampleTitle: cleanStr(body.sampleTitle ?? '', 80) || name,
      sampleSubtitle: cleanStr(body.sampleSubtitle ?? '', 120),
      sampleFooter: cleanStr(body.sampleFooter ?? '', 120),
      imageUrl: body.imageData || body.imageUrl || '',
      isActive: body.isActive !== false,
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : store.templates.length + 1,
    };
    store.templates.push(item);
    writeDemoStore(store);
    return { template: item };
  }
  if (pathname.startsWith('/api/templates/') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    const idx = store.templates.findIndex((t) => t.id === id);
    if (idx === -1) fail(404, 'Template not found.');
    const target = store.templates[idx];
    const { imageData, ...rest } = body;
    store.templates[idx] = {
      ...target,
      ...rest,
      imageUrl: imageData || (body.imageUrl !== undefined ? body.imageUrl : target.imageUrl),
    };
    writeDemoStore(store);
    return { template: store.templates[idx] };
  }
  if (pathname.startsWith('/api/templates/') && method === 'DELETE') {
    const id = pathname.split('/')[3];
    store.templates = store.templates.filter((t) => t.id !== id);
    writeDemoStore(store);
    return { deleted: true };
  }

  // Settings admin
  if (pathname === '/api/settings' && method === 'GET') {
    return { settings: store.settings };
  }
  if (pathname === '/api/settings' && method === 'PUT') {
    store.settings = { ...store.settings, ...body };
    writeDemoStore(store);
    return { settings: store.settings };
  }

  fail(404, 'Endpoint not found.');
}
