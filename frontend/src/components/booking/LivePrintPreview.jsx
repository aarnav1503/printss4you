import { useEffect, useState } from 'react';
import logoImg from '../../assets/logo.png';
import { useStorefront } from '../../context/StorefrontContext';
import { getMergedTemplatesForProduct } from '../../data/bookingData';
import TemplatePreview from '../TemplatePreview';

export default function LivePrintPreview({ item, meta }) {
  const { products: adminProducts, templates: adminTemplates } = useStorefront();
  const [showBack, setShowBack] = useState(false);

  const templates = getMergedTemplatesForProduct(item.product, adminProducts, adminTemplates);
  const isOwnUpload = item.templateId === 'custom-own';
  const activeTpl = templates.find((t) => t.id === item.templateId) || templates[0];

  const titleText = (item.previewTitle || '').trim() || activeTpl.defaultTitle;
  const subText = (item.previewSub || '').trim() || activeTpl.defaultSub;

  const sizeLabel = meta.sizes[item.sizeIdx] || meta.sizes[0];
  const finishLabel = meta.finishes[item.finishIdx] || meta.finishes[0];
  const isDouble = item.sides === 'Double-sided';

  useEffect(() => {
    if (!isDouble && showBack) setShowBack(false);
  }, [isDouble, showBack, item.product]);

  const getAspect = () => {
    const s = sizeLabel.toLowerCase();
    if (s.includes('square')) return '1 / 1';
    if (s.includes('6 × 3')) return '2 / 1';
    if (s.includes('3 × 2')) return '3 / 2';
    if (s.includes('a2')) return '1 / 1.41';
    if (item.product === 'Visiting cards') return '1.75 / 1';
    if (item.product === 'Thank you cards') return '1.45 / 1';
    if (item.product === 'Stickers') return '1 / 1';
    if (item.product === 'Wedding cards') return '0.74 / 1';
    if (item.product === 'Bill books') return '0.76 / 1';
    if (item.product === 'Pamphlets') return s.includes('dl') ? '0.52 / 1' : '0.72 / 1';
    if (item.product === 'Banners & posters') return '1.5 / 1';
    return '1.45 / 1';
  };

  const getBoxWidth = () => {
    const s = sizeLabel.toLowerCase();
    if (s.includes('6 × 3')) return '260px';
    if (s.includes('3 × 2')) return '240px';
    if (s.includes('dl')) return '122px';
    if (
      s.includes('a2') ||
      item.product === 'Wedding cards' ||
      item.product === 'Bill books' ||
      item.product === 'Pamphlets'
    ) {
      return '152px';
    }
    if (item.product === 'Stickers' || s.includes('square')) return '172px';
    return '240px';
  };

  const boxWidth = getBoxWidth();
  const sizeScale =
    item.product === 'Stickers' ? [0.84, 0.94, 1.04, 0.94][item.sizeIdx] ?? 0.94 : 1;

  const fLow = finishLabel.toLowerCase();
  const isGloss = fLow.includes('gloss') || fLow.includes('star flex');
  const isTextured = fLow.includes('textured') || fLow.includes('ivory') || fLow.includes('maplitho');
  const isTransparent = fLow.includes('transparent');
  const isMetallic = fLow.includes('metallic') || item.color === 'Metallic / Custom Spot';

  const colorClass =
    item.color === 'Black & White'
      ? 'pv-bw'
      : item.color === 'Two-Colour Print'
      ? 'pv-duo'
      : isMetallic
      ? 'pv-metal'
      : 'pv-cmyk';

  const ex = (item.extra || '').toLowerCase();
  const hasRounded = ex.includes('rounded');
  const hasGoldFoil = ex.includes('gold foil');
  const hasSpotUv = ex.includes('spot uv');
  const hasEyelets = ex.includes('eyelets');
  const hasFrame = ex.includes('frame');
  const hasEnvelope = ex.includes('envelope');
  const hasWaxSeal = ex.includes('seal');
  const hasBiFold = ex.includes('bi-fold');
  const hasTriFold = ex.includes('tri-fold');
  const hasKissCut = ex.includes('kiss-cut');
  const hasPerforation = ex.includes('perforated');
  const hasNumbering = ex.includes('numbering');
  const hasHardcover = ex.includes('hardbound');
  const hasQr =
    ex.includes('qr') || String(item.specialReq || '').toLowerCase().includes('qr');

  const copyCount = fLow.includes('triplicate') ? 3 : fLow.includes('duplicate') ? 2 : 1;
  const isCircleSticker = item.product === 'Stickers' && !hasKissCut;

  const surfaceClasses = [
    'pv-sheet',
    colorClass,
    isGloss ? 'pv-gloss' : '',
    isTextured ? 'pv-textured' : '',
    isTransparent ? 'pv-transparent' : '',
    hasRounded ? 'pv-rounded' : '',
    hasGoldFoil ? 'pv-foil' : '',
    hasSpotUv ? 'pv-uv' : '',
    hasFrame ? 'pv-framed' : '',
    isCircleSticker ? 'pv-circle' : '',
    showBack ? 'is-back' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="pv-stage" aria-label={`Preview of ${item.product}`}>
      <div className="pv-top">
        <strong className="pv-prod-name">{item.product}</strong>
        {isDouble ? (
          <div className="pv-flip-btns" role="group" aria-label="Preview side">
            <button
              type="button"
              className={!showBack ? 'active' : ''}
              onClick={() => setShowBack(false)}
            >
              Front
            </button>
            <button
              type="button"
              className={showBack ? 'active' : ''}
              onClick={() => setShowBack(true)}
            >
              Back
            </button>
          </div>
        ) : (
          <span className="pv-side-tag">Single-sided</span>
        )}
      </div>

      <div className={`pv-mat${isTransparent ? ' pv-checker' : ''}`}>
        <div
          className="pv-wrap"
          style={{
            width: `min(${boxWidth}, 100%)`,
            aspectRatio: getAspect(),
            transform: `scale(${sizeScale})`,
          }}
        >
          <span className="pv-crop tl" aria-hidden="true" />
          <span className="pv-crop tr" aria-hidden="true" />
          <span className="pv-crop bl" aria-hidden="true" />
          <span className="pv-crop br" aria-hidden="true" />

          {item.product === 'Bill books' && copyCount > 1 && (
            <>
              <div className="pv-under-copy c1" aria-hidden="true" />
              {copyCount === 3 && <div className="pv-under-copy c2" aria-hidden="true" />}
            </>
          )}
          {item.product === 'Wedding cards' && hasEnvelope && (
            <div className="pv-envelope" aria-hidden="true" />
          )}

          <div className={surfaceClasses}>
            {isGloss && <span className="pv-sheen" aria-hidden="true" />}

            {isOwnUpload ? (
              <div className="pv-art pv-custom">
                <span className="pv-back-kicker">OWN ARTWORK</span>
                <strong>{titleText}</strong>
                <span>Your uploaded file will appear in this {sizeLabel} layout</span>
                {hasQr && <span className="pv-qr" aria-label="QR placeholder" />}
              </div>
            ) : !showBack && activeTpl.isAdminTemplate ? (
              activeTpl.imageUrl ? (
                <div className="pv-art pv-admin-art">
                  <img
                    src={activeTpl.imageUrl}
                    alt={activeTpl.name}
                    className="pv-uploaded-art"
                  />
                  {hasEyelets && (
                    <>
                      <span className="pv-eyelet tl" aria-hidden="true" />
                      <span className="pv-eyelet tr" aria-hidden="true" />
                      <span className="pv-eyelet bl" aria-hidden="true" />
                      <span className="pv-eyelet br" aria-hidden="true" />
                    </>
                  )}
                </div>
              ) : (
                <div className="pv-art pv-admin-tpl-fill">
                  <TemplatePreview
                    template={activeTpl}
                    product={{ title: item.product }}
                    customText={{
                      title: titleText,
                      subtitle: subText,
                      footer: activeTpl.sampleFooter || '',
                    }}
                  />
                </div>
              )
            ) : !showBack ? (
              <FrontArtwork
                product={item.product}
                tplId={activeTpl.id}
                titleText={titleText}
                subText={subText}
                hasEyelets={hasEyelets}
                hasBiFold={hasBiFold}
                hasTriFold={hasTriFold}
                hasKissCut={hasKissCut}
                hasPerforation={hasPerforation}
                hasNumbering={hasNumbering}
                hasHardcover={hasHardcover}
                hasWaxSeal={hasWaxSeal}
                hasGoldFoil={hasGoldFoil}
                hasQr={hasQr}
              />
            ) : (
              <BackArtwork
                product={item.product}
                tplId={activeTpl.id}
                titleText={titleText}
                subText={subText}
                hasQr={hasQr}
                hasGoldFoil={hasGoldFoil}
              />
            )}
          </div>
        </div>
      </div>

      <div className="pv-caption">
        <span>{isOwnUpload ? 'Own artwork' : activeTpl.name}</span>
        <span>·</span>
        <span>{sizeLabel}</span>
        <span>·</span>
        <span>{finishLabel}</span>
        <span>·</span>
        <span>{item.color}</span>
        {item.extra && item.extra !== 'None' && (
          <>
            <span>·</span>
            <span>{item.extra}</span>
          </>
        )}
      </div>
    </div>
  );
}

function FrontArtwork({
  product,
  tplId,
  titleText,
  subText,
  hasEyelets,
  hasBiFold,
  hasTriFold,
  hasKissCut,
  hasPerforation,
  hasNumbering,
  hasHardcover,
  hasWaxSeal,
  hasGoldFoil,
  hasQr,
}) {
  if (product === 'Visiting cards') {
    return (
      <div className={`pv-art pv-vcard pv-tpl-${tplId}`}>
        <div className="pv-accent-bar" />
        <div className="pv-vc-head">
          <img src={logoImg} alt="" className="pv-brand-mini" />
        </div>
        <div className="pv-vc-body">
          <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
          <span>{subText}</span>
          <small>+91 98XXX XXXXX · hello@brand.in</small>
        </div>
        {hasQr && <span className="pv-qr" aria-label="QR placeholder" />}
      </div>
    );
  }

  if (product === 'Thank you cards') {
    return (
      <div className={`pv-art pv-ty pv-tpl-${tplId}`}>
        <div className="pv-ty-top" />
        <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
        <span>{subText}</span>
        <small>Follow us @yourbrand</small>
        {hasQr && <span className="pv-qr" aria-label="QR placeholder" />}
      </div>
    );
  }

  if (product === 'Stickers') {
    if (hasKissCut) {
      return (
        <div className={`pv-art pv-stk-sheet pv-tpl-${tplId}`}>
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className="pv-stk-mini">
              <b>{titleText.split(' ')[0]}</b>
              <em>{titleText.split(' ').slice(1).join(' ') || 'Print'}</em>
            </span>
          ))}
        </div>
      );
    }
    return (
      <div className={`pv-art pv-stk pv-tpl-${tplId}`}>
        <div className="pv-stk-ring">
          <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
          <small>{subText}</small>
        </div>
      </div>
    );
  }

  if (product === 'Wedding cards') {
    return (
      <div className={`pv-art pv-wed pv-tpl-${tplId}`}>
        <div className="pv-wed-border">
          <span className="pv-wed-kicker">WEDDING INVITATION</span>
          <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
          <small>{subText}</small>
        </div>
        {hasWaxSeal && <span className="pv-seal" aria-hidden="true">✦</span>}
      </div>
    );
  }

  if (product === 'Bill books') {
    return (
      <div className={`pv-art pv-bill pv-tpl-${tplId}${hasHardcover ? ' pv-hardcover' : ''}`}>
        <div className="pv-bill-stub" />
        {hasPerforation && <div className="pv-perf" aria-hidden="true" />}
        <div className="pv-bill-head">
          <strong>{titleText}</strong>
          {hasNumbering && <span className="pv-bill-no">No. 001</span>}
        </div>
        <div className="pv-bill-sub">{subText}</div>
        <div className="pv-bill-table">
          <div />
          <div />
          <div />
        </div>
        <span className="pv-bill-total">Total ₹ _______</span>
      </div>
    );
  }

  if (product === 'Pamphlets') {
    return (
      <div className={`pv-art pv-pam pv-tpl-${tplId}`}>
        {hasBiFold && <span className="pv-fold f50" aria-hidden="true" />}
        {hasTriFold && (
          <>
            <span className="pv-fold f33" aria-hidden="true" />
            <span className="pv-fold f66" aria-hidden="true" />
          </>
        )}
        <div className="pv-pam-top">
          <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
        </div>
        <div className="pv-pam-bottom">
          <small>{subText}</small>
        </div>
      </div>
    );
  }

  if (product === 'Banners & posters') {
    return (
      <div className={`pv-art pv-ban pv-tpl-${tplId}`}>
        {hasEyelets && (
          <>
            <span className="pv-eyelet tl" aria-hidden="true" />
            <span className="pv-eyelet tr" aria-hidden="true" />
            <span className="pv-eyelet bl" aria-hidden="true" />
            <span className="pv-eyelet br" aria-hidden="true" />
          </>
        )}
        <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
        <span>{subText}</span>
        <em>Printss4You · Pan-India</em>
      </div>
    );
  }

  return (
    <div className={`pv-art pv-custom pv-tpl-${tplId}`}>
      <img src={logoImg} alt="" className="pv-brand-mini" />
      <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
      <span>{subText}</span>
    </div>
  );
}

function BackArtwork({ product, tplId, titleText, subText, hasQr, hasGoldFoil }) {
  return (
    <div className={`pv-art pv-back-face pv-tpl-${tplId}`}>
      <span className="pv-back-kicker">BACK SIDE · {product.toUpperCase()}</span>
      <strong className={hasGoldFoil ? 'pv-gold-txt' : ''}>{titleText}</strong>
      <small>{subText}</small>
      {hasQr && <span className="pv-qr" aria-label="QR placeholder" />}
    </div>
  );
}
