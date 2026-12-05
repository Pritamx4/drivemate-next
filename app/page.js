'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, Calendar, Shield, Zap, Headphones, ArrowRight, Car, Phone } from 'lucide-react';
import { useCars, formatINR } from '@/context/CarContext';

const LOCATIONS = ['Delhi NCR', 'Chandigarh', 'Mumbai', 'Bengaluru', 'Gurgaon'];

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function HomePage() {
  const router = useRouter();
  const { cars } = useCars();
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [mounted, setMounted] = useState(false);

  if (typeof window !== 'undefined' && !mounted) {
    setTimeout(() => setMounted(true), 0);
  }

  const todayDate = getTodayDate();
  const featured = cars.filter(c => c.available).slice(0, 3);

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
    localStorage.setItem('drivemate_pickup_date', pickup);
    localStorage.setItem('drivemate_return_date', returnDate);
    localStorage.setItem('drivemate_location', location);
    const query = new URLSearchParams({ pickupDate: pickup, returnDate, location });
    router.push(`/cars?${query.toString()}`);
  };

  const handlePickupChange = (value) => {
    setPickup(value);
    setReturnDate(prev => prev && prev >= value ? prev : value);
  };

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-bg-orb orb1"></div>
        <div className="hero-bg-orb orb2"></div>
        <div className="container hero-content">
          <div className="hero-text animate-fade-up">
            <span className="badge hero-badge">🚗 India's Premium Car Rental</span>
            <h1 className="hero-title">Rent. Drive. <span className="gradient-text">Explore.</span></h1>
            <p className="hero-sub">The best cars for rent across India — pick up, enjoy the ride, and drop off. No ownership hassle, pure driving bliss.</p>
            <form className="search-card" onSubmit={handleSearch}>
              <div className="search-field">
                <Calendar size={18} className="field-icon" />
                <div className="field-info">
                  <label htmlFor="pickup-date">Pickup Date</label>
                  <input id="pickup-date" type="date" value={pickup} min={todayDate} onChange={e => handlePickupChange(e.target.value)} required />
                </div>
              </div>
              <div className="search-divider"></div>
              <div className="search-field">
                <Calendar size={18} className="field-icon" />
                <div className="field-info">
                  <label htmlFor="return-date">Return Date</label>
                  <input id="return-date" type="date" value={returnDate} min={pickup || todayDate} onChange={e => setReturnDate(e.target.value)} required />
                </div>
              </div>
              <div className="search-divider"></div>
              <div className="search-field">
                <MapPin size={18} className="field-icon" />
                <div className="field-info">
                  <label htmlFor="pickup-location">Pickup Location</label>
                  <select id="pickup-location" value={location} onChange={e => setLocation(e.target.value)} required>
                    {LOCATIONS.map(city => <option key={city} value={city}>{city}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-primary search-btn"><Search size={18} /> Find Cars</button>
            </form>
          </div>
          <div className="hero-car-image animate-fade">
            <div className="hero-car-glow"></div>
            <div className="hero-inner-circle">
              <svg viewBox="0 0 200 200" className="hero-curved-text">
                <path id="circlePath" d="M 100, 100 m -75, 0 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0" fill="transparent" />
                <text fill="var(--primary)" className="curved-svg-text"><textPath href="#circlePath" startOffset="0%">🔥 MOST RENTED THIS WEEK • MOST RENTED THIS WEEK •</textPath></text>
              </svg>
            </div>
            <img src="/cars/thar.png" alt="Mahindra Thar rental" className="hero-car-img" />
          </div>
        </div>
      </section>

      <section className="how-section" id="about">
        <div className="container">
          <h2 className="section-title">How <span className="gradient-text">DriveMate</span> Works</h2>
          <p className="section-sub">Renting a car has never been easier</p>
          <div className="how-steps">
            {[
              { step: '01', icon: <Search size={28} />, title: 'Choose Your Car', desc: 'Browse our fleet and pick the perfect rental for your trip.' },
              { step: '02', icon: <Calendar size={28} />, title: 'Pick Your Dates', desc: 'Select pickup date, return date, and your preferred location.' },
              { step: '03', icon: <Car size={28} />, title: 'Drive & Enjoy', desc: 'Collect your car, hit the road, and return it hassle-free.' },
              { step: '04', icon: <Phone size={28} />, title: '24/7 Support', desc: 'Our team is always available if you need help on the road.' },
            ].map(s => <div key={s.step} className="how-step card"><div className="hs-number">{s.step}</div><div className="hs-icon">{s.icon}</div><h3>{s.title}</h3><p>{s.desc}</p></div>)}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose <span className="gradient-text">DriveMate</span>?</h2>
          <p className="section-sub">Everything you need for a smooth rental experience</p>
          <div className="features-grid">
            {[
              { icon: <Zap size={28} />, title: 'Instant Booking', desc: 'Book your rental car in under 60 seconds with real-time availability.' },
              { icon: <Shield size={28} />, title: 'Fully Insured', desc: 'Every rental includes comprehensive motor insurance coverage.' },
              { icon: <MapPin size={28} />, title: 'GPS & Roadside Aid', desc: 'All cars come with GPS navigation and 24/7 roadside assistance.' },
              { icon: <Headphones size={28} />, title: 'Zero Hidden Charges', desc: 'Transparent daily pricing with no surprise fees or hidden costs.' },
            ].map(f => <div key={f.title} className="feature-card card"><div className="feature-icon">{f.icon}</div><h3>{f.title}</h3><p>{f.desc}</p></div>)}
          </div>
        </div>
      </section>

      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <div><h2 className="section-title">Popular <span className="gradient-text">Rentals</span></h2><p className="section-sub">Top-picked rental cars this season</p></div>
            <Link href="/cars" className="btn-outline">View All Cars <ArrowRight size={16} /></Link>
          </div>
          <div className="featured-grid">
            {mounted ? featured.map(car => (
              <div key={car.id || car._id || car.name} className="featured-car-card card">
                <div className="fc-image"><img src={car.image} alt={`Rent ${car.name}`} className="fc-car-img" /><span className="fc-category badge">{car.category}</span><div className="fc-available-dot" title="Available for rental"></div></div>
                <div className="fc-body"><div className="fc-header"><h3>{car.name}</h3></div><p className="fc-tagline">Min. age {car.minAge} · {car.mileageLimit}</p><div className="fc-price">{formatINR(car.pricePerDay)}<span>/day</span></div><Link href={`/cars/${car.id || car._id}`} className="btn-primary fc-btn">Rent Now <ArrowRight size={15} /></Link></div>
              </div>
            )) : <div className="loading-box" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>Loading top rentals...</div>}
          </div>
        </div>
      </section>

      <section className="cta-section" id="contact"><div className="container cta-inner"><div><h2>Start your journey today</h2><p>Flexible pickup, free cancellation, and no hidden fees.</p></div><Link href="/cars" className="btn-primary cta-btn">Browse Rental Cars <ArrowRight size={18} /></Link></div></section>
    </main>
  );
}
