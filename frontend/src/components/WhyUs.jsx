export default function WhyUs({ routeRef, truckProgress }) {
  return (
    <section className="why" id="why">
      <div className="wrap">
        <div className="rv">
          <span className="eyebrow">The Printss4You way</span>
          <h2 style={{ marginTop: '12px', maxWidth: '18ch' }}>
            Design. Print. Deliver. All in one place.
          </h2>
        </div>
        <div className="pillars">
          <div className="pillar p1 rv">
            <div className="big">
              We
              <br />
              Design
            </div>
            <p>Share your idea and we shape it into a print-ready design.</p>
          </div>
          <div className="pillar p2 rv" style={{ '--d': '.1s' }}>
            <div className="big">
              We
              <br />
              Print
            </div>
            <p>Quality printing on the products you need, from stickers to banners.</p>
          </div>
          <div className="pillar p3 rv" style={{ '--d': '.2s' }}>
            <div className="big">
              We
              <br />
              Deliver
            </div>
            <p>Delivery available all over India, straight to your door.</p>
          </div>
        </div>
        <div className="route" id="route" ref={routeRef}>
          <div className="rv">
            <h2 style={{ fontSize: 'clamp(1.7rem,3vw,2.4rem)' }}>
              Your order, on the road to you.
            </h2>
            <p className="lead" style={{ marginTop: '12px' }}>
              Wherever your business or celebration is in India, we can ship it. Scroll and watch
              it go.
            </p>
          </div>
          <div className="route-line rv" style={{ '--p': truckProgress }}>
            <div className="road"></div>
            <div className="truck" id="truck" aria-hidden="true">
              🚚
            </div>
            <span className="pin a">Our press</span>
            <span className="pin b">Your doorstep</span>
          </div>
        </div>
      </div>
    </section>
  );
}
