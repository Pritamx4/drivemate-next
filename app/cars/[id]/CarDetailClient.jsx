'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Star, Users, Fuel, Zap, Bluetooth, MapPin, Camera, Thermometer, Wind, ArrowRight } from 'lucide-react';
import { useCars, formatINR } from '@/context/CarContext';

const getTodayDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const EXTRA_FEATURES = [
  { icon: <Bluetooth size={18} />, label: 'Bluetooth Audio' },
  { icon: <MapPin size={18} />, label: 'GPS Navigation' },
  { icon: <Camera size={18} />, label: 'Reverse Camera' },
  { icon: <Thermometer size={18} />, label: 'Heated Seats' },
  { icon: <Wind size={18} />, label: 'Climate Control' },
  { icon: <Zap size={18} />, label: 'Fast Charge / USB' },
];

const REVIEWS = [
  { name: 'Arjun Sharma', rating: 5, date: 'Feb 2024', text: 'Amazing rental experience! The car was in spotless condition and the pick-up process was super smooth. Will use Drive Mate again!' },
  { name: 'Priya Mehta', rating: 5, date: 'Jan 2024', text: 'Booked the SUV for a weekend trip to Rajasthan. Incredible comfort, zero issues, and return was effortless.' },
  { name: 'Rohan Kapoor', rating: 4, date: 'Dec 2023', text: 'Great selection of premium self-drive cars. Competitive pricing and very responsive support on WhatsApp!' },
];

export default function CarDetailClient({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cars, loading } = useCars();
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [location, setLocation] = useState('');
  const todayDate = getTodayDate();
  const carId = params.id;
  const car = cars.find(item => String(item.id) === carId || String(item._id) === carId);

  useEffect(() => {
    const savedPickup = searchParams.get('pickupDate') || localStorage.getItem('drivemate_pickup_date') || '';
    const savedReturn = searchParams.get('returnDate') || localStorage.getItem('drivemate_return_date') || '';
    const savedLocation = searchParams.get('location') || localStorage.getItem('drivemate_location') || '';
    setPickup(savedPickup);
    setReturnDate(savedReturn);
    setLocation(savedLocation);
  }, [searchParams]);

  const days = pickup && returnDate ? Math.max(1, Math.ceil((new Date(returnDate) - new Date(pickup)) / 86400000)) : 1;

  const handlePickupChange = (value) => {
    setPickup(value);
    setReturnDate(previous => previous && previous >= value ? previous : value);
  };

  const handleBookNow = () => {
    if (!pickup || !returnDate || pickup < todayDate || returnDate < pickup) {
      alert('Please select valid pickup and return dates');
      return;
    }
    localStorage.setItem('drivemate_pickup_date', pickup);
    localStorage.setItem('drivemate_return_date', returnDate);
    localStorage.setItem('drivemate_location', location);
    router.push(`/booking/${car.id || car._id}`);
  };

  if (loading) return <div className="loading-box" style={{ padding: '160px 24px' }}>Loading car details...</div>;
  if (!car) return <div style={{ padding: '160px 24px', textAlign: 'center' }}><h2>Car not found</h2><Link href="/cars" className="btn-primary" style={{ marginTop: 20 }}>Browse Cars</Link></div>;

  return (
    <main className="detail-page"><div className="container">
      <div className="breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/cars">Rent a Car</Link><span>/</span><span className="bc-current">{car.name}</span></div>
      {car.available === false && <div className="unavail-banner">This car is currently unavailable for rental. Please browse other cars.</div>}
      <div className="detail-layout">
        <div className="detail-left">
          <div className="card detail-car-showcase"><span className="badge detail-cat-badge">{car.category}</span><img src={car.image} alt={car.name} className="detail-car-real-img" /></div>
          <div className="card detail-desc-card"><h3>About This Rental</h3><p>{car.description || car.desc}</p><div className="rental-meta"><span>📅 Min. age: {car.minAge}+</span><span>🛣️ {car.mileageLimit}</span><span>🔄 Free cancellation 24h prior</span></div></div>
          <div className="card detail-features-card"><h3>Included Features</h3><div className="features-list">{EXTRA_FEATURES.map(feature => <div key={feature.label} className="feature-item"><span className="feat-icon">{feature.icon}</span><span>{feature.label}</span></div>)}</div></div>
          <div className="card detail-reviews-card"><h3>Customer Reviews</h3><div className="reviews-list">{REVIEWS.map(review => <div key={review.name} className="review-item"><div className="review-top"><strong>{review.name}</strong><span className="review-date">{review.date}</span></div><div className="review-stars">{Array.from({ length: review.rating }, (_, index) => <Star key={index} size={14} fill="#f5a623" color="#f5a623" />)}</div><p className="review-text">{review.text}</p></div>)}</div></div>
        </div>
        <div className="detail-right"><div className="card detail-pricing-card">
          <div className="dp-header"><div><h1 className="detail-car-name">{car.name}</h1><div className="detail-rating-row"><Star size={16} fill="#f5a623" color="#f5a623" /><strong>{car.rating}</strong><span className="review-count">({car.reviews} reviews)</span></div></div><div className="dp-price-wrap"><div className="dp-price">{formatINR(car.pricePerDay)}</div><span className="dp-per-day">per day</span></div></div>
          <div className="dp-dates-box"><h4>Rental Details</h4><div className="date-pickers-grid"><div className="date-field"><label htmlFor="detail-pickup">Pickup Date</label><input id="detail-pickup" type="date" value={pickup} min={todayDate} onChange={event => handlePickupChange(event.target.value)} required /></div><div className="date-field"><label htmlFor="detail-return">Return Date</label><input id="detail-return" type="date" value={returnDate} min={pickup || todayDate} onChange={event => setReturnDate(event.target.value)} required /></div><div className="date-field"><label htmlFor="detail-location">Pickup Location</label><select id="detail-location" value={location} onChange={event => setLocation(event.target.value)}><option value="">Select location</option>{['Delhi NCR', 'Chandigarh', 'Mumbai', 'Bengaluru', 'Gurgaon'].map(city => <option key={city}>{city}</option>)}</select></div></div></div>
          <div className="cost-summary-list"><div className="cost-row"><span>Duration</span><span>{days} {days === 1 ? 'day' : 'days'}</span></div><div className="cost-row"><span>Base Rate</span><span>{formatINR(car.pricePerDay)} × {days}</span></div><div className="cost-row"><span>Insurance & Roadside Aid</span><span style={{ color: '#25D366' }}>Included Free</span></div><div className="cost-row total-row"><span>Total Payable</span><span className="total-amount">{formatINR(car.pricePerDay * days)}</span></div></div>
          <button onClick={handleBookNow} disabled={car.available === false} className="btn-primary w-full book-btn" style={{ opacity: car.available === false ? 0.5 : 1 }}>Proceed to Booking <ArrowRight size={18} /></button><p className="instant-notice">⚡ Instant WhatsApp confirmation · No prepayment required</p>
        </div></div>
      </div>
    </div></main>
  );
}
