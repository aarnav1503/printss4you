import { formatShortDate, statusSlug } from '../api';

export default function OverviewTab({ enquiries, orders, products, onNavigate, onRefresh }) {
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const activeOrders = orders.filter((o) => o.status !== 'Dispatched').length;
  const dispatchedOrders = orders.filter((o) => o.status === 'Dispatched').length;
  const activeProducts = products.filter((p) => p.isActive !== false).length;

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>Printss4You Overview</h1>
          <p>Live pulse of customer quote requests, print jobs, and storefront catalog.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onRefresh}>
            ↻ Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('orders')}
          >
            + Manage orders
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" style={{ '--k-accent': 'var(--magenta)' }}>
          <small>New Enquiries</small>
          <strong>{newEnquiries}</strong>
        </div>
        <div className="kpi-card" style={{ '--k-accent': 'var(--yellow)' }}>
          <small>Active Orders</small>
          <strong>{activeOrders}</strong>
        </div>
        <div className="kpi-card" style={{ '--k-accent': 'var(--green)' }}>
          <small>Dispatched</small>
          <strong>{dispatchedOrders}</strong>
        </div>
        <div className="kpi-card" style={{ '--k-accent': 'var(--cyan)' }}>
          <small>Active Services</small>
          <strong>{activeProducts}</strong>
        </div>
      </div>

      <div className="overview-grid">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Recent Enquiries</h2>
            <button
              type="button"
              className="admin-link-btn"
              onClick={() => onNavigate('enquiries')}
            >
              View all ({enquiries.length}) →
            </button>
          </div>
          {enquiries.length === 0 ? (
            <p className="lead">No enquiries yet.</p>
          ) : (
            <div className="mini-list">
              {enquiries.slice(0, 5).map((item) => (
                <div key={item.id} className="mini-row">
                  <div>
                    <strong>
                      {item.name} · {item.product}
                    </strong>
                    <small>
                      {item.enquiryCode} · {item.phone} · {formatShortDate(item.createdAt)}
                    </small>
                  </div>
                  <span className={`status-badge ${statusSlug(item.status)}`}>{item.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Recent Print Orders</h2>
            <button
              type="button"
              className="admin-link-btn"
              onClick={() => onNavigate('orders')}
            >
              View all ({orders.length}) →
            </button>
          </div>
          {orders.length === 0 ? (
            <p className="lead">No orders yet.</p>
          ) : (
            <div className="mini-list">
              {orders.slice(0, 5).map((order) => (
                <div key={order.id} className="mini-row">
                  <div>
                    <strong>
                      {order.orderNumber} · {order.customerName}
                    </strong>
                    <small>
                      {order.product} ({order.quantity || '100'})
                      {order.city ? ` · ${order.city}` : ''}
                    </small>
                  </div>
                  <span className={`status-badge ${statusSlug(order.status)}`}>{order.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
