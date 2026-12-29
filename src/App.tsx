import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Sun, Sunset, Phone, MessageCircle, ChevronDown, Plus, Minus } from 'lucide-react';
import { FleetStage3D, type StageMood } from './components/FleetStage3D';
import { BookingDialog } from './components/BookingDialog';
import {
  FLEET_VEHICLES,
  DESTINATIONS,
  TRIP_TYPES,
  ARRANGEMENTS,
  FAQS,
  GALLERY_REAL,
  PHONE_DISPLAY,
  OPERATING_HOURS,
  buildWhatsAppUrl,
  type VehicleId,
} from './data/fleetData';

const BASE = import.meta.env.BASE_URL;

export function App() {
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mood, setMood] = useState<StageMood>('day');
  const [headerSolid, setHeaderSolid] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [destFilter, setDestFilter] = useState<'All' | 'Karnataka' | 'Pilgrimage' | 'Hill Estates'>('All');

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingMode, setBookingMode] = useState<'vehicle' | 'tour'>('vehicle');
  const [bookingVehicle, setBookingVehicle] = useState<VehicleId>('innova');
  const [bookingDest, setBookingDest] = useState('');

  // Drive the 01 Innova -> 02 Tempo -> 03 Coach KA51 -> 04 Luxury KA52 scroll stage smoothly!
  useEffect(() => {
    let ticking = false;
    const measure = () => {
      ticking = false;
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(p);
      setHeaderSolid(window.scrollY > maxScroll - 24);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeIdx = Math.min(
    FLEET_VEHICLES.length - 1,
    Math.round(scrollProgress * (FLEET_VEHICLES.length - 1))
  );
  const activeVehicle = FLEET_VEHICLES[activeIdx];

  // Auto-center active vehicle chip on mobile horizontal bar
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const btn = rail.children[activeIdx] as HTMLElement | undefined;
    if (!btn) return;
    rail.scrollTo({
      left: Math.max(0, btn.offsetLeft - (rail.clientWidth - btn.offsetWidth) / 2),
      behavior: 'smooth',
    });
  }, [activeIdx]);

  const scrollToVehicle = useCallback((idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const y = (idx / (FLEET_VEHICLES.length - 1)) * maxScroll;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const openVehicleBooking = (id: VehicleId, dest = '') => {
    setBookingMode('vehicle');
    setBookingVehicle(id);
    setBookingDest(dest);
    setBookingOpen(true);
  };

  const openTourBooking = (dest = '') => {
    setBookingMode('tour');
    setBookingDest(dest);
    setBookingOpen(true);
  };

  const filteredDestinations = DESTINATIONS.filter((d) => {
    if (destFilter === 'All') return true;
    if (destFilter === 'Karnataka') return d.state === 'Karnataka';
    if (destFilter === 'Pilgrimage') return d.tag === 'Pilgrimage';
    return d.tag === 'Hill Estates' || d.tag === 'Western Ghats' || d.tag === 'Nilgiris' || d.tag === 'Forest Hills';
  });

  const handleQuickQuote = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.querySelector<HTMLElement>(':invalid')?.focus();
      return;
    }
    const fd = new FormData(form);
    const veh = FLEET_VEHICLES.find((v) => v.id === fd.get('q_vehicle'));
    const msg = [
      `Hello Sanchari Milestone, quick quote request:`,
      `Vehicle: ${veh?.whatsappLabel || 'Recommend for group'}`,
      `Route: ${fd.get('q_pickup')} → ${fd.get('q_dest')} (Round Trip)`,
      `Date: ${fd.get('q_date')}`,
      `Phone: ${fd.get('q_phone')}`,
    ].join('\n');
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div id="top">
      {/* SINGLE CONSISTENT EDITORIAL HEADER */}
      <header className={`site-header ${headerSolid ? 'solid' : ''} ${mood === 'golden' && !headerSolid ? 'on-dark' : ''}`}>
        <a href="#top" className="brand-link" aria-label="Sanchari Milestone home">
          <img
            src={`${BASE}brand/sanchari-emblem.png`}
            alt=""
            className="brand-emblem"
            width={34}
            height={34}
          />
          <span className="brand-stack">
            <span className="brand-title">Sanchari Milestone</span>
            <span className="brand-sub">Bengaluru · Est. 2014</span>
          </span>
        </a>

        <nav className="top-nav" aria-label="Main navigation">
          <a href="#fleet-photos">Fleet</a>
          <a href="#destinations">Routes</a>
          <a href="#arrangements">Planning</a>
          <a href="#gallery">Real Trips</a>
          <button type="button" className="nav-cta" onClick={() => openTourBooking()}>
            Plan a Trip
          </button>
        </nav>
      </header>

      <main>
        {/* SCROLL-DRIVEN 3D FLEET SHOWROOM (01 Innova -> 02 Tempo -> 03 KA 51 AK 8473 -> 04 KA 52 C 4872) */}
        <section
          ref={trackRef}
          className="fleet-scroll-track"
          aria-label="Scroll through Sanchari owned vehicles"
        >
          <div className={`fleet-stage ${mood === 'golden' ? 'is-golden' : ''}`}>
            <FleetStage3D scrollProgress={scrollProgress} mood={mood} />
            <div className="stage-scrim-top" aria-hidden="true" />
            <div className="stage-scrim-bottom" aria-hidden="true" />

            {/* Top Editorial Masthead + Lighting Switch */}
            <div className="stage-top-row">
              <div className="stage-headline">
                <p className="stage-kicker">Owned Fleet · Bengaluru</p>
                <h1>Every journey has its own story.</h1>
              </div>

              <div className="mood-toggle" role="group" aria-label="Lighting mood">
                <button
                  type="button"
                  className={`mood-btn ${mood === 'day' ? 'active' : ''}`}
                  aria-pressed={mood === 'day'}
                  onClick={() => setMood('day')}
                >
                  <Sun size={13} strokeWidth={1.8} />
                  Day
                </button>
                <button
                  type="button"
                  className={`mood-btn ${mood === 'golden' ? 'active' : ''}`}
                  aria-pressed={mood === 'golden'}
                  onClick={() => setMood('golden')}
                >
                  <Sunset size={13} strokeWidth={1.8} />
                  Dusk
                </button>
              </div>
            </div>

            {/* Bottom Active Vehicle Card + Direct "Book This Vehicle" + 01-04 Rail */}
            <div className="stage-bottom">
              <div className="active-veh-card" aria-live="polite">
                <div className="active-veh-top">
                  <span className="veh-idx-badge">{activeVehicle.index} / 04</span>
                  <span className="veh-cat-label">{activeVehicle.category}</span>
                </div>
                <h2 className="active-veh-name">{activeVehicle.name}</h2>
                <div className="active-veh-specs">
                  <span>{activeVehicle.seats}</span>
                  <span>·</span>
                  <span>{activeVehicle.cooling}</span>
                  <span>·</span>
                  <span>{activeVehicle.luggage}</span>
                </div>
                <div className="active-veh-actions">
                  <button
                    type="button"
                    className="btn-book-veh"
                    onClick={() => openVehicleBooking(activeVehicle.id)}
                  >
                    Book This Vehicle
                    <ArrowRight size={15} strokeWidth={1.9} />
                  </button>
                  {scrollProgress < 0.05 && (
                    <span className="scroll-hint">
                      <ChevronDown size={14} strokeWidth={2} />
                      Scroll to switch
                    </span>
                  )}
                </div>
              </div>

              <div className="fleet-rail-wrap">
                <div className="fleet-rail-progress" aria-hidden="true">
                  <div
                    className="fleet-rail-fill"
                    style={{ width: `${Math.round(scrollProgress * 100)}%` }}
                  />
                </div>
                <nav ref={railRef} className="fleet-rail" aria-label="Choose vehicle">
                  {FLEET_VEHICLES.map((v, i) => (
                    <button
                      key={v.id}
                      type="button"
                      className={`fleet-rail-btn ${activeIdx === i ? 'active' : ''}`}
                      aria-current={activeIdx === i ? 'true' : undefined}
                      onClick={() => scrollToVehicle(i)}
                    >
                      <span className="rail-num">{v.index}</span>
                      <span className="rail-name">
                        {v.id === 'innova'
                          ? 'Innova'
                          : v.id === 'tempo'
                            ? 'Tempo'
                            : v.id === 'bus1'
                              ? 'KA 51'
                              : 'KA 52'}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        </section>

        {/* CLEAN HAIRLINE QUICK-QUOTE STRIP (Zero clipped text or dark glass!) */}
        <section className="quick-bar-band" aria-label="Quick round-trip quote">
          <div className="container">
            <form className="quick-quote-bar" onSubmit={handleQuickQuote}>
              <div className="qq-field">
                <label htmlFor="q-veh">Vehicle</label>
                <select id="q-veh" name="q_vehicle" defaultValue="innova">
                  {FLEET_VEHICLES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.id === 'innova'
                        ? 'Innova Crysta (6–7 Seat)'
                        : v.id === 'tempo'
                          ? 'Tempo Traveller (12–17)'
                          : v.id === 'bus1'
                            ? 'Coach KA 51 AK 8473'
                            : 'Luxury KA 52 C 4872'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="qq-field">
                <label htmlFor="q-pickup">Pickup</label>
                <input id="q-pickup" name="q_pickup" type="text" defaultValue="Bengaluru" required />
              </div>
              <div className="qq-field">
                <label htmlFor="q-dest">Destination</label>
                <input id="q-dest" name="q_dest" type="text" placeholder="Coorg, Tirupati..." required />
              </div>
              <div className="qq-field">
                <label htmlFor="q-date">Date</label>
                <input id="q-date" name="q_date" type="date" required />
              </div>
              <div className="qq-field">
                <label htmlFor="q-phone">WhatsApp *</label>
                <input id="q-phone" name="q_phone" type="tel" inputMode="tel" placeholder="+91 99640..." required />
              </div>
              <button type="submit" className="btn-solid qq-submit">
                Get Quote
                <ArrowRight size={15} strokeWidth={1.9} />
              </button>
            </form>
          </div>
        </section>

        {/* SECTION 01: REAL OWNED FLEET LINEUP (With authentic real photographs!) */}
        <section id="fleet-photos" className="section-shell reveal-on-scroll">
          <div className="section-head">
            <p className="kicker">01 · Owned Fleet</p>
            <h2 className="section-title">Four vehicles. Real photos from our road desk.</h2>
            <p className="section-lead">
              Every journey begins from Bengaluru or Mysuru as a round trip with experienced drivers.
              Browse our actual fleet below or tap any vehicle to jump back to its 3D view.
            </p>
          </div>

          <div className="fleet-editorial-list">
            {FLEET_VEHICLES.map((v, idx) => (
              <article className={`fleet-row ${idx % 2 === 1 ? 'reverse' : ''}`} key={v.id}>
                <div className="fleet-row-media">
                  <img src={v.realPhoto} alt={v.realPhotoCaption} loading="lazy" />
                  <span className="media-caption-line">{v.realPhotoCaption}</span>
                </div>
                <div className="fleet-row-body">
                  <div className="row-meta">
                    <span className="row-num">{v.index}</span>
                    <span>{v.category}</span>
                  </div>
                  <h3>{v.name}</h3>
                  <p className="row-desc">{v.description}</p>
                  <dl className="spec-dl">
                    {v.specs.map((s) => (
                      <div key={s.label}>
                        <dt>{s.label}</dt>
                        <dd>{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="btn-solid"
                      onClick={() => openVehicleBooking(v.id)}
                    >
                      Book This Vehicle
                    </button>
                    <button
                      type="button"
                      className="btn-outline-quiet"
                      onClick={() => scrollToVehicle(idx)}
                    >
                      Inspect in 3D
                      <ArrowUpRight size={14} strokeWidth={1.8} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 02: DESTINATIONS & CORRIDORS */}
        <section id="destinations" className="band-mist">
          <div className="section-shell reveal-on-scroll">
            <div className="section-head-split">
              <div>
                <p className="kicker">02 · South India Routes</p>
                <h2 className="section-title">Corridors we drive every week.</h2>
              </div>
              <div className="filter-tabs" role="tablist" aria-label="Filter destinations">
                {(['All', 'Karnataka', 'Pilgrimage', 'Hill Estates'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={destFilter === cat}
                    className={`filter-tab ${destFilter === cat ? 'active' : ''}`}
                    onClick={() => setDestFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="dest-grid">
              {filteredDestinations.map((d) => (
                <article className="dest-card" key={d.name}>
                  <div className="dest-media">
                    <img src={d.image} alt={d.name} loading="lazy" />
                  </div>
                  <div className="dest-info">
                    <div className="dest-top">
                      <span className="dest-tag">{d.tag}</span>
                      <span className="dest-state">{d.state}</span>
                    </div>
                    <h3>{d.name}</h3>
                    <p className="dest-corridor">{d.corridor}</p>
                    <div className="dest-foot">
                      <span>{d.distanceNote}</span>
                      <button
                        type="button"
                        className="text-link-btn"
                        onClick={() => openTourBooking(d.name)}
                      >
                        Quote
                        <ArrowRight size={13} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 03: PLANNING & ARRANGEMENTS */}
        <section id="arrangements" className="section-shell reveal-on-scroll">
          <div className="section-head">
            <p className="kicker">03 · Travel Planning</p>
            <h2 className="section-title">Transport first — full trip planning whenever you need it.</h2>
            <p className="section-lead">
              Book just the dedicated vehicle with an experienced driver, or ask our desk to coordinate
              stays, darshan schedules, sightseeing, and meals around your group.
            </p>
          </div>

          <div className="arrangements-list">
            {ARRANGEMENTS.map((a, i) => (
              <div className="arr-row" key={a.title}>
                <span className="arr-num">0{i + 1}</span>
                <div className="arr-title-col">
                  <h3>{a.title}</h3>
                  <span className="arr-note">{a.note}</span>
                </div>
                <p className="arr-desc">{a.description}</p>
              </div>
            ))}
          </div>

          <div className="trip-types-strip">
            <span className="trip-strip-label">Groups we serve</span>
            <ul className="trip-type-list">
              {TRIP_TYPES.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* SECTION 04: REAL TRIP PHOTOGRAPHY */}
        <section id="gallery" className="band-mist">
          <div className="section-shell reveal-on-scroll">
            <div className="section-head">
              <p className="kicker">04 · On The Road</p>
              <h2 className="section-title">Actual coaches and travellers from our departures.</h2>
            </div>

            <div className="real-gallery-grid">
              {GALLERY_REAL.map((item) => (
                <figure className="real-photo-card" key={item.title}>
                  <div className="real-photo-box">
                    <img src={item.src} alt={item.title} loading="lazy" />
                  </div>
                  <figcaption>
                    <span className="real-label">{item.label}</span>
                    <span className="real-title">{item.title}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 05: FAQ */}
        <section className="section-shell reveal-on-scroll">
          <div className="faq-layout">
            <div>
              <p className="kicker">05 · Practical Details</p>
              <h2 className="section-title">Common questions before you book.</h2>
              <p className="section-lead">
                Our Bengaluru desk is open {OPERATING_HOURS} for direct calls and WhatsApp quotes.
              </p>
            </div>

            <div className="faq-list">
              {FAQS.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <div className="faq-item" key={item.q}>
                    <button
                      type="button"
                      className="faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                    >
                      <span>{item.q}</span>
                      {isOpen ? <Minus size={18} strokeWidth={1.6} /> : <Plus size={18} strokeWidth={1.6} />}
                    </button>
                    {isOpen && <p className="faq-a">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* EDITORIAL FOOTER */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-cta-row">
            <div>
              <p className="kicker">Bengaluru · {OPERATING_HOURS}</p>
              <h2 className="footer-heading">Ready to plan your next departure?</h2>
              <p className="footer-copy">
                Share your pickup point, destination, and date — we reply with the best vehicle match and clear round-trip quotation.
              </p>
            </div>
            <div className="footer-buttons">
              <button type="button" className="btn-amber" onClick={() => openTourBooking()}>
                Plan a Trip
                <ArrowUpRight size={16} strokeWidth={1.8} />
              </button>
              <a
                href={buildWhatsAppUrl('Hello Sanchari Milestone, I would like to enquire about a trip from Bengaluru.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-footer-outline"
              >
                <MessageCircle size={16} strokeWidth={1.8} />
                WhatsApp {PHONE_DISPLAY}
              </a>
            </div>
          </div>

          <div className="footer-meta">
            <div className="footer-brand-note">
              <strong>Sanchari Milestone</strong> · Every Journey Has Its Own Story. (Est. 2014)
            </div>
            <a href={`tel:${PHONE_DISPLAY.replace(/\s+/g, '')}`} className="footer-phone">
              <Phone size={14} strokeWidth={1.8} />
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </footer>

      <BookingDialog
        open={bookingOpen}
        initialMode={bookingMode}
        initialVehicle={bookingVehicle}
        initialDestination={bookingDest}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
