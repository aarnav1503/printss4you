// Demo / sample rates in ₹ for frontend estimation only.
// Final pricing, turnaround, and shipping are confirmed by Printss4You on proof review.

export const CATEGORIES = ['All', 'Business', 'Marketing', 'Events', 'Custom'];

export const COLOR_OPTIONS = [
  'Full Colour (CMYK)',
  'Black & White',
  'Two-Colour Print',
  'Metallic / Custom Spot',
];

export const PRINT_TYPES = [
  'Digital Print',
  'Offset Print',
  'Large Format / Flex',
  'Screen / Foil Print',
];

export const SIDE_OPTIONS = ['Single-sided', 'Double-sided'];

export const TIME_SLOTS = [
  'Anytime (10 AM – 8 PM)',
  'Morning (10 AM – 1 PM)',
  'Afternoon (1 PM – 5 PM)',
  'Evening (5 PM – 8 PM)',
];

export const ACCEPTED_FORMATS = '.pdf,.png,.jpg,.jpeg,.ai,.cdr,.psd';
export const ACCEPTED_LABEL = 'PDF, PNG, JPG, JPEG, AI, CDR, PSD';

export const PRODUCTS = {
  'Visiting cards': {
    category: 'Business',
    popular: true,
    icon: 'a-card',
    vb: '0 0 240 140',
    description: 'Sharp, pocket-ready business cards that carry your name and brand.',
    minQty: 100,
    turnaround: '2–3 working days',
    rate: 2,
    tiers: [100, 250, 500, 1000, 2500],
    sizes: ['Standard (3.5 × 2 in)', 'Square (2.5 × 2.5 in)', 'Custom size'],
    finishes: ['350 GSM Matte', 'Gloss lamination', 'Textured card'],
    extras: ['None', 'Rounded corners', 'Spot UV', 'Gold foil'],
  },
  Stickers: {
    category: 'Marketing',
    popular: true,
    icon: 'a-sticker',
    vb: '0 0 150 150',
    description: 'Custom-cut stickers for packaging, gifting, jars, and thank-you seals.',
    minQty: 100,
    turnaround: '2–4 working days',
    rate: 2.5,
    tiers: [100, 250, 500, 1000, 2500],
    sizes: ['2 × 2 in', '3 × 3 in', '4 × 4 in', 'Custom size'],
    finishes: ['Paper gloss', 'Vinyl waterproof', 'Transparent vinyl'],
    extras: ['Die-cut', 'Kiss-cut sheets', 'Matte laminate'],
  },
  'Wedding cards': {
    category: 'Events',
    popular: true,
    icon: 'a-wed',
    vb: '0 0 180 240',
    description: 'Rich, celebratory invitations crafted for weddings and special occasions.',
    minQty: 50,
    turnaround: '4–6 working days',
    rate: 25,
    tiers: [50, 100, 250, 500, 1000],
    sizes: ['5 × 7 in', '6 × 9 in', 'Custom size'],
    finishes: ['350 GSM Matte', 'Textured ivory', 'Metallic shimmer'],
    extras: ['Matching envelope', 'Gold foil', 'Wax / sticker seal'],
  },
  'Bill books': {
    category: 'Business',
    popular: false,
    icon: 'a-bill',
    vb: '0 0 200 240',
    description: 'Neat, numbered GST and shop bill books with duplicate or triplicate copies.',
    minQty: 5,
    turnaround: '3–5 working days',
    rate: 90,
    tiers: [5, 10, 20, 50, 100],
    sizes: ['A5 (Half page)', 'A4 (Full page)', '1/6 sheet'],
    finishes: ['Single copy bond', 'Carbonless / NCR duplicate', 'Carbonless / NCR triplicate'],
    extras: ['Sequential numbering', 'Perforated tear-off', 'Hardbound cover'],
  },
  Pamphlets: {
    category: 'Marketing',
    popular: false,
    icon: 'a-pam',
    vb: '0 0 200 240',
    description: 'Vibrant flyers and leaflets to promote your shop, offer, or event.',
    minQty: 100,
    turnaround: '2–4 working days',
    rate: 1.5,
    tiers: [100, 250, 500, 1000, 2500],
    sizes: ['A5', 'A4', 'DL / 1/3 A4'],
    finishes: ['90 GSM Maplitho', '130 GSM Gloss art', '170 GSM Matte art'],
    extras: ['None', 'Bi-fold', 'Tri-fold'],
  },
  'Banners & posters': {
    category: 'Marketing',
    popular: false,
    icon: 'a-poster',
    vb: '0 0 150 210',
    description: 'High-visibility shopfront banners, flex boards, and indoor event posters.',
    minQty: 1,
    turnaround: '1–3 working days',
    rate: 250,
    tiers: [1, 2, 5, 10, 25],
    sizes: ['3 × 2 ft', '6 × 3 ft', 'A2 poster', 'Custom size'],
    finishes: ['Normal flex', 'Star flex', 'Vinyl / Sunboard'],
    extras: ['Metal eyelets', 'Wooden / iron frame ready', 'Matte lamination'],
  },
  'Thank you cards': {
    category: 'Business',
    popular: false,
    icon: 'a-card2',
    vb: '0 0 240 140',
    description: 'Brand inserts and appreciation cards to delight every parcel recipient.',
    minQty: 100,
    turnaround: '2–3 working days',
    rate: 3,
    tiers: [100, 250, 500, 1000, 2500],
    sizes: ['A7 (Postcard mini)', 'A6 (4 × 6 in)', 'Square 4 × 4 in'],
    finishes: ['300 GSM Matte', '350 GSM Textured', 'Gloss coated'],
    extras: ['None', 'Rounded corners', 'QR code layout'],
  },
  'Something else': {
    category: 'Custom',
    popular: false,
    icon: 'a-banner',
    vb: '0 0 360 130',
    description: 'Custom printing work — envelopes, letterheads, tags, menus, or bespoke jobs.',
    minQty: 1,
    turnaround: 'Confirmed on review',
    rate: 0,
    tiers: [100, 250, 500, 1000],
    sizes: ['Custom size (specify below)'],
    finishes: ['To be discussed'],
    extras: ['Custom finishing'],
  },
};

export const PRODUCT_NAMES = Object.keys(PRODUCTS);

export const KIT = [
  ['Visiting card', 'Visiting cards'],
  ['Thank you card', 'Thank you cards'],
  ['Sticker', 'Stickers'],
  ['Bill book', 'Bill books'],
  ['Pamphlet', 'Pamphlets'],
  ['Wedding card', 'Wedding cards'],
  ['Banner / Poster', 'Banners & posters'],
].map(([label, product]) => ({ label, product }));

export const BUNDLES = [
  {
    title: 'Starting a business',
    text: 'Look established from your first parcel.',
    tone: 'cyan',
    items: ['Visiting cards', 'Thank you cards', 'Stickers'],
  },
  {
    title: 'Running a shop',
    text: 'Bill customers and bring in more of them.',
    tone: 'yellow',
    items: ['Bill books', 'Banners & posters', 'Pamphlets'],
  },
  {
    title: 'Planning a wedding',
    text: 'Matching pieces with your names.',
    tone: 'pink',
    items: ['Wedding cards', 'Stickers'],
  },
];

export const DESIGN_FEE = 300;
export const EXPRESS_RATE = 0.25;
export const DEMO_DELIVERY_FEE = 120;
export const DEMO_COUPONS = {
  PRINT10: { label: '10% demo discount', rate: 0.1 },
};

const SIZE_STEP = [1, 1.35, 1.7, 1.5];

export function estimateItem(item) {
  const p = PRODUCTS[item.product];
  if (!p || !p.rate) return { base: 0, extraFee: 0, amount: 0, quoteRequired: true };

  const qty = Number(item.qty);
  if (!Number.isInteger(qty) || qty < p.minQty || qty > 100000) {
    return { base: 0, extraFee: 0, amount: 0, quoteRequired: true };
  }

  const sizeLabel = p.sizes[item.sizeIdx] || '';
  if (sizeLabel.toLowerCase().includes('custom')) {
    return { base: 0, extraFee: 0, amount: 0, quoteRequired: true };
  }

  const tierIdx = Math.max(0, p.tiers.filter((t) => qty >= t).length - 1);
  const discount = [1, 0.9, 0.8, 0.7, 0.6][tierIdx] ?? 0.6;
  const sizeFactor = SIZE_STEP[item.sizeIdx] ?? 1;
  const finishFactor = 1 + (item.finishIdx || 0) * 0.2;
  const sideFactor = item.sides === 'Double-sided' ? 1.35 : 1;
  const colorFactor = item.color === 'Metallic / Custom Spot' ? 1.2 : 1;
  const extraFee = item.extra && item.extra !== 'None' ? Math.round(qty * 0.4 + 120) : 0;

  const base = Math.round(
    p.rate * qty * discount * sizeFactor * finishFactor * sideFactor * colorFactor
  );

  return {
    base,
    extraFee,
    amount: base + extraFee,
    quoteRequired: false,
  };
}

export const TEMPLATES = {
  'Visiting cards': [
    { id: 'classic', name: 'Classic Studio', swatch: ['#FFFFFF', '#1F3A9E'], defaultTitle: 'Your Name', defaultSub: 'Founder · Your Brand' },
    { id: 'midnight', name: 'Midnight Slash', swatch: ['#16163A', '#E6177F'], defaultTitle: 'Your Brand', defaultSub: 'Managing Director' },
    { id: 'editorial', name: 'Warm Editorial', swatch: ['#FFFBF4', '#16163A'], defaultTitle: 'Your Name', defaultSub: 'Studio & Consulting' },
    { id: 'magenta', name: 'Bold Magenta', swatch: ['#E6177F', '#FFC21A'], defaultTitle: 'Your Brand', defaultSub: 'Creative & Print' },
  ],
  'Thank you cards': [
    { id: 'ribbon', name: 'CMYK Ribbon', swatch: ['#FFFFFF', '#E6177F'], defaultTitle: 'Thank You!', defaultSub: 'For supporting our business' },
    { id: 'boutique', name: 'Warm Boutique', swatch: ['#FFFBF4', '#12A4DC'], defaultTitle: 'With Gratitude', defaultSub: 'Hope you love your parcel' },
    { id: 'darkluxe', name: 'Dark Luxe', swatch: ['#16163A', '#FFC21A'], defaultTitle: 'Thank You!', defaultSub: 'Crafted especially for you' },
  ],
  Stickers: [
    { id: 'ty-ring', name: 'Thank You Ring', swatch: ['#FFFFFF', '#E6177F'], defaultTitle: 'Thank You!', defaultSub: 'HANDCRAFTED' },
    { id: 'good-green', name: 'Good Things Green', swatch: ['#1E9150', '#FFC21A'], defaultTitle: 'Good Things', defaultSub: 'TAKE TIME' },
    { id: 'navy-seal', name: 'Navy Gold Seal', swatch: ['#16163A', '#FFC21A'], defaultTitle: 'Your Brand', defaultSub: 'QUALITY SEAL' },
  ],
  'Wedding cards': [
    { id: 'royal-maroon', name: 'Royal Maroon', swatch: ['#6E1230', '#F0C766'], defaultTitle: 'Aarav & Diya', defaultSub: 'Save the Date · Venue & Details' },
    { id: 'ivory-heritage', name: 'Ivory Heritage', swatch: ['#FFF8EA', '#6E1230'], defaultTitle: 'Aarav & Diya', defaultSub: 'Together with our families' },
    { id: 'emerald-gold', name: 'Emerald & Gold', swatch: ['#114B36', '#F0C766'], defaultTitle: 'Aarav & Diya', defaultSub: 'Wedding Invitation' },
  ],
  'Bill books': [
    { id: 'tax-magenta', name: 'Standard Invoice', swatch: ['#FFFFFF', '#E6177F'], defaultTitle: 'TAX INVOICE', defaultSub: 'Your Business Name' },
    { id: 'corp-navy', name: 'Corporate Navy', swatch: ['#F6F8FF', '#1F3A9E'], defaultTitle: 'CASH / BILL MEMO', defaultSub: 'GST Registered Store' },
    { id: 'retail-green', name: 'Minimal Retail', swatch: ['#F4FBF7', '#1E9150'], defaultTitle: 'ESTIMATE / BILL', defaultSub: 'Thank you for visiting' },
  ],
  Pamphlets: [
    { id: 'grow-biz', name: 'Grow Business', swatch: ['#FFFFFF', '#1F3A9E'], defaultTitle: 'GROW YOUR BUSINESS', defaultSub: 'Special Offer · Call Now' },
    { id: 'promo-pop', name: 'Bold Promo Split', swatch: ['#E6177F', '#FFC21A'], defaultTitle: 'FESTIVE MEGA SALE', defaultSub: 'Up to 30% Off · Visit Today' },
    { id: 'corp-clean', name: 'Clean Corporate', swatch: ['#16163A', '#12A4DC'], defaultTitle: 'YOUR BRAND SERVICES', defaultSub: 'Fast · Reliable · Pan-India' },
  ],
  'Banners & posters': [
    { id: 'grad-sale', name: 'Vibrant Gradient', swatch: ['#1F3A9E', '#F57A1F'], defaultTitle: 'GRAND OPENING', defaultSub: 'Visit Store · Call 98219 11674' },
    { id: 'yellow-impact', name: 'Yellow High-Impact', swatch: ['#FFC21A', '#16163A'], defaultTitle: 'BIG LAUNCH OFFER', defaultSub: 'Open All Days · Best Prices' },
    { id: 'midnight-event', name: 'Midnight Event', swatch: ['#16163A', '#12A4DC'], defaultTitle: 'SPECIAL EVENT', defaultSub: 'Join Us This Weekend' },
  ],
  'Something else': [
    { id: 'studio-proof', name: 'Clean Studio Proof', swatch: ['#FFFBF4', '#16163A'], defaultTitle: 'Custom Print Proof', defaultSub: 'Tailored to your dimensions' },
    { id: 'brand-bold', name: 'Bold Brand Sheet', swatch: ['#16163A', '#E6177F'], defaultTitle: 'Custom Brand Print', defaultSub: 'Ready for your artwork' },
  ],
};

export function getProductTemplates(product) {
  return TEMPLATES[product] || TEMPLATES['Something else'];
}

function normalizeProductKey(value = '') {
  return String(value).trim().toLowerCase();
}

/**
 * Merge Admin-managed templates (including uploaded artwork images) with built-in templates
 * for a given product name, prioritizing Admin templates first.
 */
export function getMergedTemplatesForProduct(
  productName,
  adminProducts = [],
  adminTemplates = []
) {
  const builtIn = getProductTemplates(productName);
  const targetKey = normalizeProductKey(productName);
  if (!targetKey || !Array.isArray(adminTemplates) || adminTemplates.length === 0) {
    return builtIn;
  }

  const matchingProdIds = new Set(
    (adminProducts || [])
      .filter(
        (p) =>
          normalizeProductKey(p.title) === targetKey ||
          normalizeProductKey(p.pickValue) === targetKey
      )
      .map((p) => p.id)
  );

  const mappedAdmin = adminTemplates
    .filter((t) => t.isActive !== false && matchingProdIds.has(t.productId))
    .map((t) => ({
      id: t.id,
      name: t.name,
      badge: t.badge || '',
      swatch: [t.bgColor || '#FFFFFF', t.accentColor || '#E6177F'],
      defaultTitle: t.sampleTitle || t.name,
      defaultSub: t.sampleSubtitle || '',
      sampleFooter: t.sampleFooter || '',
      bgColor: t.bgColor || '#FFFFFF',
      accentColor: t.accentColor || '#E6177F',
      textColor: t.textColor || '#16163A',
      layout: t.layout || 'corner-accent',
      imageUrl: t.imageUrl || '',
      isAdminTemplate: true,
    }));

  if (mappedAdmin.length === 0) return builtIn;

  const adminNames = new Set(mappedAdmin.map((t) => normalizeProductKey(t.name)));
  const remainingBuiltIn = builtIn.filter((b) => !adminNames.has(normalizeProductKey(b.name)));
  return [...mappedAdmin, ...remainingBuiltIn];
}

export function createItemConfig(product) {
  const p = PRODUCTS[product];
  const firstTpl = getProductTemplates(product)[0];
  return {
    product,
    templateId: firstTpl.id,
    previewTitle: '',
    previewSub: '',
    qty: p.tiers[0],
    customQty: '',
    useCustomQty: false,
    sizeIdx: 0,
    finishIdx: 0,
    color: COLOR_OPTIONS[0],
    printType: product === 'Banners & posters' ? PRINT_TYPES[2] : PRINT_TYPES[0],
    sides:
      product === 'Stickers' || product === 'Bill books' || product === 'Banners & posters'
        ? SIDE_OPTIONS[0]
        : SIDE_OPTIONS[1],
    extra: p.extras[0],
    specialReq: '',
    notes: '',
  };
}

export const money = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

export const BOOKING_FAQS = [
  {
    q: 'Are the prices shown final?',
    a: 'No — rates shown on this page are sample demo estimates. Once you submit your booking request, our team reviews your specs and design file and confirms the exact quotation before printing.',
  },
  {
    q: 'What design file formats do you accept?',
    a: 'You can attach PDF, PNG, JPG, JPEG, AI, CDR, or PSD files. If you do not have a design ready, select "Request design assistance" and describe what you need.',
  },
  {
    q: 'How long does printing and delivery take?',
    a: 'Most standard orders are dispatched within 2–5 working days after proof approval. Delivery is available all over India, or you can choose pickup.',
  },
  {
    q: 'Can I modify or cancel a booking after submitting?',
    a: 'Yes. Use the Booking Modification / Cancellation Request section below with your reference number before your order goes to press.',
  },
];
