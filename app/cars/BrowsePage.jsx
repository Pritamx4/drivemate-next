'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, Fuel, Users, Star, ArrowRight, Plus, Minus } from 'lucide-react';
import { useCars, formatINR } from '@/context/CarContext';

const CATEGORIES = ['All', 'SUV', 'Hatchback', 'Sedan', 'Sports', 'Electric'];
const LOCATIONS = ['Delhi NCR', 'Chandigarh', 'Mumbai', 'Bengaluru', 'Gurgaon'];

export default function BrowsePage() {
  const { cars, loading } = useCars();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [transmission, setTransmission] = useState('All');
  const [sortBy, setSortBy] = useState('Recommended');
  const [showUnavailable, setShowUnavailable] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [trip, setTrip] = useState({ pickupDate: '', returnDate: '', location: '' });

  useEffect(() => {
    const pickupDate = searchParams.get('pickupDate') || localStorage.getItem('drivemate_pickup_date') || '';
    const returnDate = searchParams.get('returnDate') || localStorage.getItem('drivemate_return_date') || '';
    const location = searchParams.get('location') || localStorage.getItem('drivemate_location') || '';
    setTrip({ pickupDate, returnDate, location });
    if (pickupDate) localStorage.setItem('drivemate_pickup_date', pickupDate);
    if (returnDate) localStorage.setItem('drivemate_return_date', returnDate);
    if (location) localStorage.setItem('drivemate_location', location);
  }, [searchParams]);

  const filtered = cars.filter(car => {
    const matchesSearch = car.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || car.category === activeCategory;
    const matchesPrice = car.pricePerDay <= maxPrice;
    const matchesTransmission = transmission === 'All' || car.transmission === transmission;
    const matchesAvailability = showUnavailable || car.available;
    return matchesSearch && matchesCategory && matchesPrice && matchesTransmission && matchesAvailability;
  }).sort((a, b) => {
    if (sortBy === 'Price: Low to High') return a.pricePerDay - b.pricePerDay;
    if (sortBy === 'Price: High to Low') return b.pricePerDay - a.pricePerDay;
    if (sortBy === 'Rating') return b.rating - a.rating;
    return 0;
  });

  const query = new URLSearchParams();
  Object.entries(trip).forEach(([key, value]) => { if (value) query.set(key, value); });
  const queryString = query.toString();

  return (
    <main className="browse-page">
      <div className="browse-header"><div className="container"><h1>Rent a <span className="gradient-text">Premium Car</span></h1><p>{filtered.length} vehicles available for your self-drive journey</p></div></div>
      <div className="container browse-layout">
        <aside className={`sidebar card ${isMobileFilterOpen ? 'mobile-open' : ''}`}>
          <button className="sidebar-header" type="button" onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}><span className="sidebar-title"><SlidersHorizontal size={18} color="var(--primary)" />Filters</span><span className="mobile-filter-toggle">{isMobileFilterOpen ? <Minus size={18} /> : <Plus size={18} />}</span></button>
          <div className="filter-content">
            <div className="filter-group"><label>Car Type</label><div className="category-pills">{CATEGORIES.map(category => <button key={category} onClick={() => setActiveCategory(category)} className={`cat-pill ${activeCategory === category ? 'active' : ''}`}>{category}</button>)}</div></div>
            <div className="filter-group"><div className="price-label-row"><label>Max Rent</label><span className="price-val">{formatINR(maxPrice)}/day</span></div><input type="range" min={1000} max={15000} step={500} value={maxPrice} onChange={event => setMaxPrice(Number(event.target.value))} className="price-slider" /><div className="price-range-labels"><span>₹1,000</span><span>₹15,000</span></div></div>
            <div className="filter-group"><label>Transmission</label><div className="radio-group">{['All', 'Auto', 'Manual'].map(type => <label key={type} className="form-check-label"><input type="radio" name="transmission" checked={transmission === type} onChange={() => setTransmission(type)} /><span>{type}</span></label>)}</div></div>
            <div className="filter-group"><label className="form-check-label"><input type="checkbox" checked={showUnavailable} onChange={event => setShowUnavailable(event.target.checked)} /><span>Show unavailable cars</span></label></div>
            <button onClick={() => { setActiveCategory('All'); setMaxPrice(15000); setTransmission('All'); setSearch(''); setShowUnavailable(false); }} className="btn-outline w-full" style={{ marginTop: 10, width: '100%', padding: 10 }}>Reset Filters</button>
          </div>
        </aside>
        <div className="cars-content-area">
          <div className="cars-topbar"><div className="search-input-wrap"><Search size={18} className="search-icon-inside" /><input type="search" placeholder="Search by car name..." value={search} onChange={event => setSearch(event.target.value)} className="search-input" /></div><select value={sortBy} onChange={event => setSortBy(event.target.value)} className="sort-select"><option>Recommended</option><option>Price: Low to High</option><option>Price: High to Low</option><option value="Rating">Top Rated</option></select></div>
          {(trip.pickupDate || trip.returnDate || trip.location) && <div className="search-summary">{trip.location && <span>Pickup location: <strong>{LOCATIONS.includes(trip.location) ? trip.location : trip.location}</strong></span>}{trip.pickupDate && <span>Pickup: <strong>{trip.pickupDate}</strong></span>}{trip.returnDate && <span>Return: <strong>{trip.returnDate}</strong></span>}</div>}
          {loading ? <div className="loading-box">Loading rental cars...</div> : filtered.length === 0 ? <div className="card empty-box"><h3>No cars found matching your criteria</h3><p>Try adjusting your search filters or resetting them</p></div> : <div className="cars-grid">{filtered.map(car => <article key={car.id || car._id || car.name} className="featured-car-card card"><div className="fc-image"><img src={car.image} alt={car.name} className="fc-car-img" /><span className="fc-category badge">{car.category}</span><div className="fc-available-dot" style={{ background: car.available ? '#25D366' : '#ff4444', boxShadow: car.available ? '0 0 10px #25D366' : '0 0 10px #ff4444' }} title={car.available ? 'Available' : 'Unavailable'} /></div><div className="fc-body"><div className="fc-header"><h3>{car.name}</h3><div className="fc-rating"><Star size={14} fill="#f5a623" color="#f5a623" /> {car.rating}</div></div><div className="car-specs-row"><span><Users size={14} /> {car.seats} Seats</span><span><Fuel size={14} /> {car.fuel}</span><span>⚙️ {car.transmission}</span></div><div className="fc-price">{formatINR(car.pricePerDay)}<span>/day</span></div><Link href={`/cars/${car.id || car._id}${queryString ? `?${queryString}` : ''}`} className="btn-primary fc-btn" style={{ opacity: car.available ? 1 : 0.6 }}>{car.available ? 'Rent Now' : 'View Details'} <ArrowRight size={15} /></Link></div></article>)}</div>}
        </div>
      </div>
    </main>
  );
}
