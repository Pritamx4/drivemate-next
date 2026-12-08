'use client';

import { useState, useMemo, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  Search,
  Compass,
  Calendar,
  ShieldCheck,
  Zap,
  Headphones,
  ArrowRight,
  Car,
  Phone,
} from 'lucide-react';
import { useCars, formatINR } from '@/context/CarContext';

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const emptySubscribe = () => () => {};

export default function HomePage() {
  const router = useRouter();
  const { cars, loading } = useCars();
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const todayDate = getTodayDate();

  const heroCar = useMemo(() => {
    if (!cars || cars.length === 0) return null;
    return [...cars].sort((a, b) => {
      const countDiff = (b.bookingCount || 0) - (a.bookingCount || 0);
      if (countDiff !== 0) return countDiff;
      return Number(Boolean(b.available)) - Number(Boolean(a.available));
    })[0];
  }, [cars]);

  const featured = cars.filter((c) => c.available).slice(0, 3);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!pickup || !returnDate) {
      alert('Please select pickup and return dates');
      return;
    }
    if (pickup < todayDate) {
      alert('Pickup date cannot be in the past');
      return;
    }
    if (returnDate < pickup) {
      alert('Return date cannot be earlier than the pickup date');
      return;
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('drivemate_pickup_date', pickup);
      localStorage.setItem('drivemate_return_date', returnDate);
    }
    router.push('/cars');
  };

  const handlePickupChange = (value) => {
    setPickup(value);
    setReturnDate((prev) => (prev && prev >= value ? prev : value));
  };

  return (
    <main className="home" suppressHydrationWarning>
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg-orb orb1"></div>
        <div className="hero-bg-orb orb2"></div>
        <div className="container hero-content">
          <div className="hero-text animate-fade-up">
            <span className="badge hero-badge">
              <Award size={14} /> India&apos;s Premium Car Rental
            </span>
            <h1 className="hero-title">
              Rent. Drive. <span className="gradient-text">Explore.</span>
            </h1>
            <p className="hero-sub">
              The best cars for rent across India — pick up, enjoy the ride, and drop off. No ownership hassle, pure driving bliss.
            </p>

            <form className="search-card" onSubmit={handleSearch}>
              <div className="search-field">
                <Calendar size={18} className="field-icon" />
                <div className="field-info">
                  <label htmlFor="hero-pickup">Pickup Date</label>
                  <input
                    id="hero-pickup"
                    type="date"
                    value={pickup}
                    min={todayDate}
                    onChange={(e) => handlePickupChange(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="search-divider"></div>
              <div className="search-field">
                <Calendar size={18} className="field-icon" />
                <div className="field-info">
                  <label htmlFor="hero-return">Return Date</label>
                  <input
                    id="hero-return"
                    type="date"
                    value={returnDate}
                    min={pickup || todayDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary search-btn">
                <Search size={18} /> Find Cars
              </button>
            </form>
          </div>

          <div className="hero-car-image animate-fade">
            <div className="hero-car-glow"></div>
            <div className="hero-inner-circle">
              <svg viewBox="0 0 200 200" className="hero-curved-text" aria-hidden="true">
                <path id="circlePath" d="M 100, 100 m -75, 0 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0" fill="transparent" />
                <text className="curved-svg-text">
                  <textPath href="#circlePath" startOffset="0%">
                    MOST RENTED THIS WEEK • MOST RENTED THIS WEEK •
                  </textPath>
                </text>
              </svg>
            </div>
            {mounted && !loading && heroCar ? (
              <Link
                href={`/cars/${heroCar.id || heroCar._id}`}
                aria-label={`${heroCar.bookingCount > 0 ? 'Most Booked' : 'Featured'}: ${heroCar.name}`}
                title={`${heroCar.bookingCount > 0 ? 'Most Booked' : 'Featured'} · ${heroCar.name}`}
                className="hero-car-link"
              >
                <img
                  src={heroCar.image}
                  alt={`${heroCar.name} rental`}
                  className="hero-car-img"
                />
              </Link>
            ) : (
              <div className="hero-car-img hero-car-placeholder" aria-busy="true">
                <Car size={44} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="how-section" id="about">
        <div className="container">
          <h2 className="section-title">
            How <span className="gradient-text">Drive Mate</span> Works
          </h2>
          <p className="section-sub">Renting a car has never been easier</p>
          <div className="how-steps">
            {[
              { step: '01', icon: <Search size={24} strokeWidth={1.9} />, title: 'Choose Your Car', desc: 'Browse our fleet and pick the perfect rental for your trip.' },
              { step: '02', icon: <Calendar size={24} strokeWidth={1.9} />, title: 'Pick Your Dates', desc: 'Select pickup date, return date, and your preferred location.' },
              { step: '03', icon: <Car size={24} strokeWidth={1.9} />, title: 'Drive & Enjoy', desc: 'Collect your car, hit the road, and return it hassle-free.' },
              { step: '04', icon: <Phone size={24} strokeWidth={1.9} />, title: '24/7 Support', desc: 'Our team is always available if you need help on the road.' },
            ].map((s) => (
              <div key={s.step} className="how-step card">
                <div className="hs-number">{s.step}</div>
                <div className="hs-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">
            Why Choose <span className="gradient-text">Drive Mate</span>?
          </h2>
          <p className="section-sub">Everything you need for a smooth rental experience</p>
          <div className="features-grid">
            {[
              { icon: <Zap size={22} strokeWidth={1.9} />, title: 'Instant Booking', desc: 'Book your rental car in under 60 seconds with real-time availability.' },
              { icon: <ShieldCheck size={22} strokeWidth={1.9} />, title: 'Fully Insured', desc: 'Every rental includes comprehensive motor insurance coverage.' },
              { icon: <Compass size={22} strokeWidth={1.9} />, title: 'GPS & Roadside Aid', desc: 'All cars come with GPS navigation and 24/7 roadside assistance.' },
              { icon: <Headphones size={22} strokeWidth={1.9} />, title: '24/7 Support', desc: 'Our customer care team is available around the clock for you.' },
            ].map((f) => (
              <div key={f.title} className="feature-card card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">
                Popular <span className="gradient-text">Rentals</span>
              </h2>
              <p className="section-sub">Top-picked rental cars this season</p>
            </div>
            <Link href="/cars" className="btn-outline">
              View All Cars <ArrowRight size={16} />
            </Link>
          </div>
          <div className="featured-grid">
            {mounted ? (
              featured.map((car) => (
                <div key={car.id || car._id || car.name} className="featured-car-card card">
                  <div className="fc-image">
                    <img src={car.image} alt={`Rent ${car.name}`} className="fc-car-img" />
                    <span className="fc-category badge">{car.category}</span>
                    <div
                      className={`fc-available-dot ${car.available ? '' : 'unavailable'}`}
                      title={car.available ? 'Available for rental' : 'Unavailable'}
                    ></div>
                  </div>
                  <div className="fc-body">
                    <div className="fc-header">
                      <h3>{car.name}</h3>
                    </div>
                    <p className="fc-tagline">Min. age {car.minAge} · {car.mileageLimit}</p>
                    <div className="fc-footer">
                      <div className="fc-price">
                        {formatINR(car.pricePerDay)}<span>/day</span>
                      </div>
                      <Link href={`/cars/${car.id || car._id}`} className="btn-primary fc-btn">
                        Rent Now <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="loading-box" style={{ gridColumn: '1 / -1' }}>
                Loading top rentals...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="cta-section" id="contact">
        <div className="container cta-inner">
          <div>
            <h2>Start your journey today</h2>
            <p>Flexible pickup, free cancellation, and no hidden fees.</p>
          </div>
          <Link href="/cars" className="btn-primary cta-btn">
            Browse Rental Cars <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
