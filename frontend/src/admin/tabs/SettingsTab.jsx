import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function SettingsTab({ settings, onUpdated, onNotify }) {
  const [form, setForm] = useState(
    settings || {
      announcementText: '',
      phoneDisplay: '',
      phoneHref: '',
      whatsappNumber: '',
      email: '',
      instagramUrl: '',
      youtubeUrl: '',
      deliveryNote: '',
    }
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/settings', {
        method: 'PUT',
        body: form,
      });
      await onUpdated();
      onNotify('ok', 'Storefront settings updated live.');
    } catch (err) {
      onNotify('err', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>Storefront Settings</h1>
          <p>Update the announcement bar, phone numbers, WhatsApp, and social links live.</p>
        </div>
      </div>

      <form className="settings-card" onSubmit={handleSubmit}>
        <div className="settings-grid">
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="set-announce">Top announcement banner text</label>
            <input
              id="set-announce"
              value={form.announcementText || ''}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="set-phone-disp">Phone display</label>
            <input
              id="set-phone-disp"
              value={form.phoneDisplay || ''}
              onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="set-phone-href">Phone tel: link</label>
            <input
              id="set-phone-href"
              value={form.phoneHref || ''}
              onChange={(e) => setForm({ ...form, phoneHref: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="set-wa">WhatsApp number (with country code)</label>
            <input
              id="set-wa"
              placeholder="919821911674"
              value={form.whatsappNumber || ''}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="set-email">Business email</label>
            <input
              id="set-email"
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="set-ig">Instagram URL</label>
            <input
              id="set-ig"
              type="url"
              value={form.instagramUrl || ''}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="set-yt">YouTube URL</label>
            <input
              id="set-yt"
              type="url"
              value={form.youtubeUrl || ''}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
            />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="set-del">Delivery note</label>
            <input
              id="set-del"
              value={form.deliveryNote || ''}
              onChange={(e) => setForm({ ...form, deliveryNote: e.target.value })}
            />
          </div>
        </div>

        <div className="quote-actions" style={{ marginTop: '22px' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings →'}
          </button>
        </div>
      </form>
    </div>
  );
}
