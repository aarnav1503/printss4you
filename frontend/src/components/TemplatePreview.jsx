export function detectProductShape(product) {
  const id = (product?.id || '').toLowerCase();
  const title = (product?.title || '').toLowerCase();
  const sym = (product?.symbolId || '').toLowerCase();

  if (id.includes('sticker') || title.includes('sticker') || sym.includes('sticker')) {
    return 'sticker';
  }
  if (id.includes('visiting') || title.includes('visiting') || title.includes('card') && sym.includes('card')) {
    return 'card';
  }
  if (id.includes('wedding') || title.includes('wedding') || sym.includes('wed')) {
    return 'wedding';
  }
  if (id.includes('bill') || title.includes('bill') || sym.includes('bill')) {
    return 'bill';
  }
  if (id.includes('pamphlet') || title.includes('pamphlet') || title.includes('flyer') || sym.includes('pam')) {
    return 'pamphlet';
  }
  if (id.includes('banner') || title.includes('banner') || title.includes('poster') || sym.includes('poster')) {
    return 'banner';
  }
  return 'card';
}

export default function TemplatePreview({
  template,
  product,
  customText,
  compact = false,
}) {
  const shape = detectProductShape(product);
  const layout = template?.layout || 'corner-accent';
  const bg = template?.bgColor || '#FFFFFF';
  const accent = template?.accentColor || '#E6177F';
  const fg = template?.textColor || '#16163A';

  const title = (customText?.title ?? template?.sampleTitle) || template?.name || 'Your Brand';
  const subtitle = (customText?.subtitle ?? template?.sampleSubtitle) || '';
  const footer = (customText?.footer ?? template?.sampleFooter) || '';

  const isRound = shape === 'sticker' || layout === 'round-seal';

  return (
    <div
      className={`tpl-canvas shape-${shape} layout-${layout}${isRound ? ' is-round' : ''}${
        compact ? ' is-compact' : ''
      }`}
      style={{
        '--tpl-bg': bg,
        '--tpl-accent': accent,
        '--tpl-fg': fg,
      }}
    >
      {template?.imageUrl ? (
        <img
          src={template.imageUrl}
          alt={template.name || 'Product template'}
          className="tpl-uploaded-img"
        />
      ) : (
        <>
          <div className="tpl-deco" aria-hidden="true" />
          <div className="tpl-inner">
            {template?.badge && !compact && (
              <span className="tpl-chip">{template.badge}</span>
            )}
            <div className="tpl-title">{title}</div>
            {subtitle && <div className="tpl-sub">{subtitle}</div>}

            {(shape === 'bill' || layout === 'sheet-grid') && (
              <div className="tpl-bill-grid" aria-hidden="true">
                <span>Item</span>
                <span>Qty</span>
                <span>Amt</span>
                <i />
                <i />
                <i />
              </div>
            )}

            {footer && <div className="tpl-foot">{footer}</div>}
          </div>
        </>
      )}
    </div>
  );
}
