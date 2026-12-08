'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, MessageCircle } from 'lucide-react';
import { useCars, formatINR } from '@/context/CarContext';
import { formatWhatsAppNumber } from '@/lib/whatsapp';

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function BookingClient({ params }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { cars, refreshCars } = useCars();
  const car = cars.find(c => String(c.id) === resolvedParams.id || String(c._id) === resolvedParams.id) || cars[0];

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    license: '',
    pickupDate: '',
    returnDate: '',
  });

  const [loading, setLoading] = useState(false);
  const todayDate = getTodayDate();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedPickup = localStorage.getItem('drivemate_pickup_date');
      const storedReturn = localStorage.getItem('drivemate_return_date');
      const pickupDate = storedPickup && storedPickup >= getTodayDate() ? storedPickup : '';
      const returnDate = storedReturn && storedReturn >= pickupDate && storedReturn >= getTodayDate() ? storedReturn : '';
      if (storedPickup || storedReturn) {
        queueMicrotask(() => {
          setForm(prev => ({ ...prev, pickupDate, returnDate }));
        });
      }
    }
  }, []);

  if (!car) {
    return <div className="loading-box" style={{ padding: '160px 24px' }}>Loading vehicle details...</div>;
  }

  const days = form.pickupDate && form.returnDate
    ? Math.max(1, Math.ceil((new Date(form.returnDate) - new Date(form.pickupDate)) / 86400000))
    : 3;

  const total = (car.pricePerDay || 2000) * days;

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'phone') {
      let digits = value.replace(/\D/g, '');
      if (digits.length === 12 && digits.startsWith('91')) {
        digits = digits.slice(2);
      } else if (digits.length === 11 && digits.startsWith('0')) {
        digits = digits.slice(1);
      }
      setForm(prev => ({ ...prev, phone: digits.slice(0, 10) }));
      return;
    }

    if (name === 'pickupDate') {
      setForm(prev => ({
        ...prev,
        pickupDate: value,
        returnDate: prev.returnDate && prev.returnDate >= value ? prev.returnDate : value,
      }));
      return;
    }

    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(form.phone)) {
      alert('Please enter a 10-digit mobile number.');
      return;
    }
    if (!form.pickupDate || form.pickupDate < todayDate || !form.returnDate || form.returnDate < form.pickupDate) {
      alert('Please select a valid return date on or after the pickup date.');
      return;
    }

    setLoading(true);

    const bookingData = {
      carId: car.id || car._id,
      carName: car.name,
      ...form,
      days,
      totalCost: total
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });

      const data = await res.json();

      if (res.ok) {
        const msg = [
          `🚗 *New Car Rental Request — DriveMate*`,
          ``,
          `*Car:* ${car.name} (${car.category})`,
          `*Pickup Date:* ${form.pickupDate}`,
          `*Return Date:* ${form.returnDate}`,
          `*Duration:* ${days} day${days > 1 ? 's' : ''}`,
          `*Total Cost:* ${formatINR(total)}`,
          ``,
          `*Customer Details*`,
          `*Name:* ${form.fullName}`,
          `*Phone:* ${form.phone}`,
          `*Driving Licence:* ${form.license}`,
          `*Address:* ${form.address}`,
          ``,
          `_Booking ID: ${data.booking?._id || 'N/A'}_`,
        ].join('\n');

        const waNumber = formatWhatsAppNumber(data.ownerWhatsApp) || '919876543210';
        const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
        
        refreshCars();
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        router.push('/confirmation');
      } else {
        alert('Booking failed: ' + (data.message || 'Server error'));
      }
    } catch (err) {
      alert('Could not submit booking request. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="booking-page">
      <div className="container booking-container">
        <div className="booking-header">
          <h1 className="booking-title">Complete Your <span className="gradient-text">Rental</span></h1>
          <p className="booking-sub">Fill in your contact and trip details — your request connects directly to our team via WhatsApp</p>
        </div>

        <div className="booking-layout">
          {/* Booking Form */}
          <form onSubmit={handleSubmit} className="card booking-form-card">
            <h3>Renter Information</h3>

            <div className="form-fields-wrap">
              <div className="form-field full">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="e.g. Rahul Sharma"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile"
                    value={form.phone}
                    onChange={handleChange}
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    title="Enter a 10-digit mobile number"
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Email (Optional)</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-field full">
                <label>Driving Licence Number *</label>
                <input
                  type="text"
                  name="license"
                  placeholder="e.g. DL-0420110012345"
                  value={form.license}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field full">
                <label>Delivery Address / Location *</label>
                <input
                  type="text"
                  name="address"
                  placeholder="City, Area or Hotel for pickup"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label>Pickup Date *</label>
                  <input
                    type="date"
                    name="pickupDate"
                    value={form.pickupDate}
                    min={todayDate}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Return Date *</label>
                  <input
                    type="date"
                    name="returnDate"
                    value={form.returnDate}
                    min={form.pickupDate || todayDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full submit-booking-btn"
              >
                {loading ? 'Submitting Request...' : <><MessageCircle size={17} /> Send Rental Request via WhatsApp</>}
              </button>
            </div>
          </form>

          {/* Booking Summary Box */}
          <div className="card booking-summary-card">
            <h4>Rental Vehicle</h4>
            
            <div className="summary-car-box">
              <img src={car.image} alt={car.name} className="summary-car-img" />
              <h3>{car.name}</h3>
              <span className="badge">{car.category}</span>
            </div>

            <div className="summary-pricing-list">
              <div className="summary-row">
                <span>Rate per day:</span>
                <span>{formatINR(car.pricePerDay)}</span>
              </div>
              <div className="summary-row">
                <span>Total Days:</span>
                <span>{days}</span>
              </div>
              <div className="summary-row">
                <span>Security Deposit:</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>Pay at Pickup</span>
              </div>
              <div className="summary-row total">
                <span>Estimated Total:</span>
                <span className="price-accent">{formatINR(total)}</span>
              </div>
            </div>

            <div className="summary-trust-notice">
              <ShieldCheck size={18} />
              <p><strong>No instant online charges:</strong> We confirm vehicle availability with you on WhatsApp first before payment.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
