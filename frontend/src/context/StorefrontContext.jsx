import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PHONE_DISPLAY, PHONE_HREF, SERVICES } from '../data/printData';

const DEFAULT_SETTINGS = {
  announcementText: 'All-over-India delivery available',
  phoneDisplay: PHONE_DISPLAY,
  phoneHref: PHONE_HREF,
  whatsappNumber: '919821911674',
  email: 'printss4you@gmail.com',
  instagramUrl: 'https://www.instagram.com/printss4you/',
  youtubeUrl: 'https://www.youtube.com/@printss4you',
  deliveryNote: 'Delivery available all over India',
};

const DEFAULT_PRODUCTS = SERVICES.map((s, idx) => ({
  id: `seed-${idx + 1}`,
  ...s,
  startingPrice: '',
  moq: '',
  isActive: true,
  sortOrder: idx + 1,
}));

const StorefrontContext = createContext({
  settings: DEFAULT_SETTINGS,
  products: DEFAULT_PRODUCTS,
  templates: [],
  loading: false,
  refreshStorefront: async () => {},
});

export function StorefrontProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = await res.json();
      if (data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (Array.isArray(data.templates)) {
        setTemplates(data.templates);
      }
    } catch {
      // Keep default static fallback if backend is offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  return (
    <StorefrontContext.Provider
      value={{ settings, products, templates, loading, refreshStorefront }}
    >
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  return useContext(StorefrontContext);
}
