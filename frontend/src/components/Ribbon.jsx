export default function Ribbon() {
  const trackText = (
    <span>
      Stickers <em>✦</em> Visiting cards <em>✦</em> Wedding cards <em>✦</em> Bill books <em>✦</em>{' '}
      Pamphlets <em>✦</em> Banners &amp; posters <em>✦</em>
    </span>
  );

  return (
    <div className="ribbon-clip">
      <div className="ribbon" aria-hidden="true">
        <div className="ribbon-track">
          {trackText}
          {trackText}
        </div>
      </div>
    </div>
  );
}
