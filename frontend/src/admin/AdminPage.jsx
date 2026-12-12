import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../assets/logo.png';
import { useStorefront } from '../context/StorefrontContext';
import AdminLogin from './AdminLogin';
import { apiRequest } from './api';
import OverviewTab from './tabs/OverviewTab';
import EnquiriesTab from './tabs/EnquiriesTab';
import OrdersTab from './tabs/OrdersTab';
import ProductsTab from './tabs/ProductsTab';
import TemplatesTab from './tabs/TemplatesTab';
import SettingsTab from './tabs/SettingsTab';
import './admin.css';

const TAB_ICONS = {
  overview: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  ),
  enquiries: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  orders: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16.5 9.4l-9-5.19" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  products: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <circle cx="7" cy="7" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  templates: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="14" height="12" rx="2" />
      <path d="M7 20h12a2 2 0 0 0 2-2V8" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
};

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'enquiries', label: 'Enquiries' },
  { id: 'orders', label: 'Orders' },
  { id: 'products', label: 'Products' },
  { id: 'templates', label: 'Templates' },
  { id: 'settings', label: 'Settings', desktopOnlyBottom: true },
];

export default function AdminPage() {
  const { refreshStorefront } = useStorefront();
  const [authState, setAuthState] = useState('checking'); // checking | guest | authed
  const [activeTab, setActiveTab] = useState('overview');
  const [banner, setBanner] = useState(null); // { type: 'ok' | 'err', text: string }

  const [enquiries, setEnquiries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [templateProductFilter, setTemplateProductFilter] = useState('all');
  const [settings, setSettings] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  const notify = useCallback((type, text) => {
    setBanner({ type, text });
  }, []);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [enqRes, ordRes, prodRes, tplRes, setRes] = await Promise.all([
        apiRequest('/api/enquiries'),
        apiRequest('/api/orders'),
        apiRequest('/api/products'),
        apiRequest('/api/templates'),
        apiRequest('/api/settings'),
      ]);
      setEnquiries(enqRes.enquiries || []);
      setOrders(ordRes.orders || []);
      setProducts(prodRes.products || []);
      setTemplates(tplRes.templates || []);
      setSettings(setRes.settings || null);
    } catch (err) {
      if (err.status === 401) {
        setAuthState('guest');
      } else {
        notify('err', err.message || 'Failed to load admin data.');
      }
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    apiRequest('/api/auth/me')
      .then((res) => {
        if (!active) return;
        setAuthState(res.authenticated ? 'authed' : 'guest');
      })
      .catch(() => {
        if (active) setAuthState('guest');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authState === 'authed') {
      loadAll();
    }
  }, [authState, loadAll]);

  const handleLogout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthState('guest');
  };

  if (authState === 'checking') {
    return <div className="admin-loading">Checking admin session…</div>;
  }

  if (authState === 'guest') {
    return <AdminLogin onSuccess={() => setAuthState('authed')} />;
  }

  const newEnquiryCount = enquiries.filter((e) => e.status === 'new').length;
  const activeOrdersCount = orders.filter((o) => o.status !== 'Dispatched').length;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <Link className="admin-side-brand" to="/">
          <img src={logoImg} alt="Printss4You" />
          <span>Admin</span>
        </Link>

        <nav className="admin-nav">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-nav-btn${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="admin-nav-icon">{TAB_ICONS[tab.id]}</span>
              <span>{tab.label}</span>
              {tab.id === 'enquiries' && newEnquiryCount > 0 && (
                <span className="admin-nav-badge">{newEnquiryCount}</span>
              )}
              {tab.id === 'orders' && activeOrdersCount > 0 && (
                <span className="admin-nav-badge">{activeOrdersCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-side-foot">
          <Link className="admin-side-link" to="/">
            View Storefront ↗
          </Link>
          <button type="button" className="admin-side-link" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div>
        <header className="admin-topbar">
          <div className="admin-topbar-brand">
            <img src={logoImg} alt="Printss4You" />
            <span>Admin</span>
          </div>
          <div className="admin-topbar-actions">
            <button
              type="button"
              className="admin-topbar-icon-btn"
              onClick={() => setActiveTab('settings')}
              aria-label="Open settings"
            >
              {TAB_ICONS.settings}
            </button>
            <Link to="/">Storefront ↗</Link>
            <button type="button" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </header>

        <main className="admin-main">
          {banner && (
            <div className={`admin-banner-msg ${banner.type}`} role="status">
              <span>{banner.text}</span>
              <button
                type="button"
                className="admin-link-btn"
                onClick={() => setBanner(null)}
                aria-label="Dismiss message"
              >
                ✕
              </button>
            </div>
          )}

          {loadingData && enquiries.length === 0 && orders.length === 0 ? (
            <div className="admin-panel">Loading Printss4You workspace…</div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewTab
                  enquiries={enquiries}
                  orders={orders}
                  products={products}
                  onNavigate={setActiveTab}
                  onRefresh={loadAll}
                />
              )}
              {activeTab === 'enquiries' && (
                <EnquiriesTab
                  enquiries={enquiries}
                  whatsappNumber={settings?.whatsappNumber || '919821911674'}
                  onUpdated={loadAll}
                  onNotify={notify}
                  onOpenOrders={() => setActiveTab('orders')}
                />
              )}
              {activeTab === 'orders' && (
                <OrdersTab
                  orders={orders}
                  products={products}
                  onUpdated={loadAll}
                  onNotify={notify}
                />
              )}
              {activeTab === 'products' && (
                <ProductsTab
                  products={products}
                  templates={templates}
                  onManageTemplates={(productId) => {
                    setTemplateProductFilter(productId);
                    setActiveTab('templates');
                  }}
                  onUpdated={async () => {
                    await loadAll();
                    await refreshStorefront();
                  }}
                  onNotify={notify}
                />
              )}
              {activeTab === 'templates' && (
                <TemplatesTab
                  templates={templates}
                  products={products}
                  selectedProductFilter={templateProductFilter}
                  onSelectProductFilter={setTemplateProductFilter}
                  onUpdated={async () => {
                    await loadAll();
                    await refreshStorefront();
                  }}
                  onNotify={notify}
                />
              )}
              {activeTab === 'settings' && (
                <SettingsTab
                  settings={settings}
                  onUpdated={async () => {
                    await loadAll();
                    await refreshStorefront();
                  }}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      <nav className="admin-bottom-nav" aria-label="Mobile admin tabs">
        {TABS.filter((t) => !t.desktopOnlyBottom).map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`admin-bottom-btn${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="b-icon">{TAB_ICONS[tab.id]}</span>
            <span>{tab.label}</span>
            {tab.id === 'enquiries' && newEnquiryCount > 0 && (
              <span className="admin-bottom-badge">{newEnquiryCount}</span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
