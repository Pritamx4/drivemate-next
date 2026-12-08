'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  BatteryCharging,
  Bluetooth,
  Compass,
  Camera,
  Thermometer,
  Wind,
  Calendar,
  Gauge,
  RotateCcw,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { useCars, formatINR } from '@/context/CarContext';

const EXTRA_FEATURES = [
  { icon: <Bluetooth size={18} />, label: 'Bluetooth Audio' },
  { icon: <Compass size={18} />, label: 'GPS Navigation' },
  { icon: <Camera size={18} />, label: 'Reverse Camera' },
  { icon: <Thermometer size={18} />, label: 'Heated Seats' },
  { icon: <Wind size={18} />, label: 'Climate Control' },
  { icon: <BatteryCharging size={18} />, label: 'Fast Charge / USB' },
];

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function CarDetailClient({ params }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { cars, loading } = useCars();
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const todayDate = getTodayDate();

  const car = cars.find(
    (c) => String(c.id) === resolvedParams.id || String(c._id) === resolvedParams.id
  );

  const days =
    pickup && returnDate
      ? Math.max(1, Math.ceil((new Date(returnDate) - new Date(pickup)) / 86400000))
      : 1;

  if (loading) {
    return (
      <div className="loading-box" style={{ padding: '160px 24px' }}>
        Loading car details...
      </div>
    );
  }

  if (!car) {
    return (
      <div style={{ padding: '160px 24px', textAlign: 'center' }}>
        <h2>Car not found</h2>
        <Link href="/cars" className="btn-primary" style={{ marginTop: '20px' }}>
          Browse Cars
        </Link>
      </div>
    );
  }

  const handlePickupChange = (value) => {
    setPickup(value);
    setReturnDate((prev) => (prev && prev >= value ? prev : value));
  };

  const handleBookNow = () => {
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
    if (pickup) localStorage.setItem('drivemate_pickup_date', pickup);
    if (returnDate) localStorage.setItem('drivemate_return_date', returnDate);
    router.push(`/booking/${car.id}`);
  };

  return (
    <main className="detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/cars">Rent a Car</Link>
          <span>/</span>
          <span className="bc-current">{car.name}</span>
        </div>

        {car.available === false && (
          <div className="unavail-banner">
            <AlertTriangle size={18} />
            <span>
              This car is currently unavailable for rental. Please check back later or browse other cars.
            </span>
          </div>
        )}

        <div className="detail-layout">
          {/* Left Column: Showcase & Details */}
          <div className="detail-left">
            <div className="card detail-car-showcase">
              <span className="badge detail-cat-badge">{car.category}</span>
              <img src={car.image} alt={car.name} className="detail-car-real-img" />
            </div>

            <div className="card detail-desc-card">
              <h3>About This Rental</h3>
              <p>{car.description || car.desc}</p>
              <div className="rental-meta">
                <span><Calendar size={15} /> Min. age: {car.minAge}+</span>
                <span><Gauge size={15} /> {car.mileageLimit}</span>
                <span><RotateCcw size={15} /> Free cancellation 24h prior</span>
              </div>
            </div>

            <div className="card detail-features-card">
              <h3>Included Features</h3>
              <div className="features-list">
                {EXTRA_FEATURES.map((f) => (
                  <div key={f.label} className="feature-item">
                    <span className="feat-icon">{f.icon}</span>
                    <span>{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Pricing & Quick Booking Widget */}
          <div className="detail-right">
            <div className="card detail-pricing-card">
              <div className="dp-header">
                <div>
                  <h1 className="detail-car-name">{car.name}</h1>
                </div>
                <div className="dp-price-wrap">
                  <div className="dp-price">{formatINR(car.pricePerDay)}</div>
                  <span className="dp-per-day">per day</span>
                </div>
              </div>

              <div className="dp-dates-box">
                <h4>Select Dates</h4>
                <div className="date-pickers-grid">
                  <div className="date-field">
                    <label htmlFor="detail-pickup">Pickup Date</label>
                    <input
                      id="detail-pickup"
                      type="date"
                      value={pickup}
                      min={todayDate}
                      onChange={(e) => handlePickupChange(e.target.value)}
                      required
                    />
                  </div>
                  <div className="date-field">
                    <label htmlFor="detail-return">Return Date</label>
                    <input
                      id="detail-return"
                      type="date"
                      value={returnDate}
                      min={pickup || todayDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Cost Summary */}
              <div className="cost-summary-list">
                <div className="cost-row">
                  <span>Duration</span>
                  <span>{days} {days === 1 ? 'day' : 'days'}</span>
                </div>
                <div className="cost-row">
                  <span>Base Rate</span>
                  <span>{formatINR(car.pricePerDay)} × {days}</span>
                </div>
                <div className="cost-row">
                  <span>Insurance & Roadside Aid</span>
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>Included Free</span>
                </div>
                <div className="cost-row total-row">
                  <span>Total Payable</span>
                  <span className="total-amount">{formatINR(car.pricePerDay * days)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBookNow}
                disabled={car.available === false}
                className="btn-primary book-btn"
              >
                Proceed to Booking <ArrowRight size={18} />
              </button>

              <p className="instant-notice">
                <CheckCircle size={14} style={{ color: 'var(--success)' }} />
                <span>Instant WhatsApp confirmation · No prepayment required</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
