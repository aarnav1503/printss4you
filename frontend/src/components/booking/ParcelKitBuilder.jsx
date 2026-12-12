import { useRef, useState } from 'react';
import { BUNDLES, KIT, PRODUCTS, createItemConfig, estimateItem, money } from '../../data/bookingData';

export default function ParcelKitBuilder({
  selectedItems,
  onAddProducts,
  onSelectProduct,
  onAnnounce,
}) {
  const [parcel, setParcel] = useState([]);
  const nextId = useRef(1);

  const parcelTotal = parcel.reduce(
    (sum, entry) => sum + estimateItem(createItemConfig(entry.product)).amount,
    0
  );

  const handleDropToParcel = (product) => {
    setParcel((prev) => [...prev, { id: nextId.current++, product }]);
    onAnnounce(`${product} dropped into your parcel.`);
  };

  const handleRemoveFromParcel = (id, product) => {
    setParcel((prev) => prev.filter((item) => item.id !== id));
    onAnnounce(`${product} removed from parcel.`);
  };

  const handleAddParcelToBooking = () => {
    if (!parcel.length) return;
    const uniqueProducts = [...new Set(parcel.map((p) => p.product))];
    onAddProducts(uniqueProducts);
    onAnnounce(`${uniqueProducts.length} kit product(s) added to your booking.`);
    setParcel([]);
  };

  const handleLoadBundle = (bundle) => {
    setParcel(bundle.items.map((product) => ({ id: nextId.current++, product })));
    onAddProducts(bundle.items);
    onAnnounce(`${bundle.title} bundle loaded into your parcel and booking.`);
  };

  return (
    <div className="bk-kit-section">
      <section className="bk-kit" aria-labelledby="bk-h">
        <div>
          <span className="eyebrow">Interactive kit builder</span>
          <h2 id="bk-h" className="bk-kit-title">
            Pack your own brand kit
          </h2>
          <p className="bk-sub">
            Tap what you need and watch it drop into your parcel, or pick a ready-made starter kit below.
          </p>
          <div className="bk-chips">
            {KIT.map((k) => (
              <button
                type="button"
                key={k.product}
                onClick={() => handleDropToParcel(k.product)}
              >
                + {k.label}
              </button>
            ))}
          </div>
          <p className="bk-kit-price">
            <strong className="bk-total">{money(parcelTotal)}</strong>{' '}
            <span>{parcel.length} {parcel.length === 1 ? 'item' : 'items'} in parcel</span>
          </p>
          <p className="bk-muted">Estimate only. Sample starter-tier rates shown.</p>
          <div className="bk-kit-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!parcel.length}
              onClick={handleAddParcelToBooking}
            >
              Add my kit to booking
            </button>
            {parcel.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setParcel([])}
              >
                Clear parcel
              </button>
            )}
          </div>
        </div>

        <div className="bk-box">
          <ul className="bk-tray" aria-label="Your parcel preview">
            {!parcel.length && (
              <li className="bk-empty">Tap any item on the left to drop it into your parcel.</li>
            )}
            {parcel.map((entry) => {
              const prod = PRODUCTS[entry.product];
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    aria-label={`Remove ${entry.product} from parcel`}
                    title="Click to remove from parcel"
                    onClick={() => handleRemoveFromParcel(entry.id, entry.product)}
                  >
                    <svg viewBox={prod.vb} aria-hidden="true">
                      <use href={`#${prod.icon}`} />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div className="bk-bundles">
        {BUNDLES.map((b) => {
          const allSelected = b.items.every((item) =>
            selectedItems.some((sel) => sel.product === item)
          );
          return (
            <article key={b.title} className={`bk-bundle ${b.tone}`}>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
              <div className="bk-bundle-pills">
                {b.items.map((itemName) => (
                  <button
                    type="button"
                    className="bk-pill"
                    key={itemName}
                    onClick={() => onSelectProduct(itemName)}
                  >
                    {KIT.find((k) => k.product === itemName)?.label.replace(' / Poster', '') ||
                      itemName}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleLoadBundle(b)}
              >
                {allSelected ? 'Bundle in booking ✓' : 'Load this bundle'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
