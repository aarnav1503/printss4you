import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createInitialDemoStore } from '../data/demoStore';
import { appRequest } from '../utils/apiClient';

const SEED = createInitialDemoStore();

const StorefrontContext = createContext({
  settings: SEED.settings,
  products: SEED.products,
  templates: SEED.templates,
  loading: false,
  refreshStorefront: async () => {},
});

export function StorefrontProvider({ children }) {
  const [settings, setSettings] = useState(SEED.settings);
  const [products, setProducts] = useState(SEED.products);
  const [templates, setTemplates] = useState(SEED.templates);
  const [loading, setLoading] = useState(true);

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await appRequest('/api/storefront');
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
      // Keep seeded fallback on unexpected failure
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
