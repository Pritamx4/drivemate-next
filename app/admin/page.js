'use client';

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Car,
  Plus,
  Trash2,
  LogOut,
  CheckCircle,
  Camera,
  RefreshCw,
  Calendar,
  Users,
  Fuel,
  BatteryCharging,
  Settings2,
  ClipboardList,
  IndianRupee,
  User,
  Phone,
  CreditCard,
  MapPin,
  X,
  Clock,
  MessageCircle,
} from 'lucide-react';
import { useCars, formatINR } from '@/context/CarContext';
import { buildWhatsAppWebUrl } from '@/lib/whatsapp';

const CATEGORIES = ['SUV', 'Sedan', 'Hatchback', 'Sports', 'Electric', 'Luxury'];
const emptySubscribe = () => () => {};
const hasAdminToken = () =>
  typeof window !== 'undefined' && Boolean(window.localStorage.getItem('dm_admin_token'));

export default function AdminDashboardPage() {
  const router = useRouter();
  const { cars, loading, addCar, removeCar, toggleAvailability, refreshCars } = useCars();
  const isAuthenticated = useSyncExternalStore(emptySubscribe, hasAdminToken, () => false);
  const [activeTab, setActiveTab] = useState('cars'); // 'cars', 'bookings'
  const [showAddModal, setShowAddModal] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    category: 'SUV',
    pricePerDay: '',
    seats: 5,
    fuel: 'Petrol',
    transmission: 'Auto',
    image: '/cars/scorpio_n.png',
    description: '',
    mileageLimit: 'Unlimited KMs',
    minAge: 21,
  });

  const notify = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3500);
  };

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('dm_admin_token')}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setBookings(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('dm_admin_token');
    if (!token) {
      router.replace('/admin-login');
      return;
    }
    let active = true;
    fetch('/api/bookings', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (active && ok) {
          setBookings(Array.isArray(data) ? data : []);
        }
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('dm_admin_token');
    router.replace('/admin-login');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('dm_admin_token')}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, image: data.url }));
        notify('Image uploaded successfully!');
      } else {
        alert(data.message || 'Image upload failed');
      }
    } catch {
      alert('Upload error');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateCar = async (e) => {
    e.preventDefault();
    const success = await addCar({
      ...form,
      pricePerDay: Number(form.pricePerDay),
      seats: Number(form.seats),
      minAge: Number(form.minAge),
      isAvailable: true,
    });

    if (success) {
      setShowAddModal(false);
      setForm({
        name: '',
        category: 'SUV',
        pricePerDay: '',
        seats: 5,
        fuel: 'Petrol',
        transmission: 'Auto',
        image: '/cars/scorpio_n.png',
        description: '',
        mileageLimit: 'Unlimited KMs',
        minAge: 21,
      });
      notify('Car added successfully to fleet!');
    } else {
      alert('Failed to add car');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('dm_admin_token')}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status } : b)));
        await refreshCars();
        notify(`Booking status updated to ${status}`);
      }
    } catch {
      alert('Failed to update booking');
    }
  };

  const handleSeedCars = async () => {
    if (!confirm('Re-seed initial cars in the database?')) return;
    setSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        await refreshCars();
        notify(`Database seeded! Added ${data.count} cars.`);
      } else {
        alert('Seed failed: ' + data.message);
      }
    } catch {
      alert('Seed error');
    } finally {
      setSeeding(false);
    }
  };

  if (!isAuthenticated) return null;

  const totalCars = cars.length;
  const availableCars = cars.filter((c) => c.available).length;
  const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;

  return (
    <div className="admin-shell">
      {/* Desktop Sidebar */}
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-title">
            Drive<span className="logo-accent">Mate</span> Admin
          </div>
          <div className="admin-sidebar-sub">Fleet &amp; Booking Operations</div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('cars')}
          className={`admin-nav-btn ${activeTab === 'cars' ? 'active' : ''}`}
        >
          <Car size={17} />
          <span>Fleet Cars ({cars.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('bookings');
            fetchBookings();
          }}
          className={`admin-nav-btn ${activeTab === 'bookings' ? 'active' : ''}`}
        >
          <ClipboardList size={17} />
          <span>Bookings ({bookings.length})</span>
        </button>

        <Link href="/admin/prices" className="admin-nav-btn">
          <IndianRupee size={17} />
          <span>Vehicle Pricing</span>
        </Link>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-btn danger"
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="admin-main">
        <div className="admin-page-header">
          <div>
            <h1>
              Admin <span className="gradient-text">Dashboard</span>
            </h1>
            <p>Manage fleet availability, rates, and incoming customer requests</p>
          </div>
          <div className="admin-header-actions">
            <button
              type="button"
              onClick={handleSeedCars}
              disabled={seeding}
              className="btn-outline"
              style={{ fontSize: '13px', padding: '10px 16px' }}
            >
              <RefreshCw size={15} /> {seeding ? 'Seeding...' : 'Seed Fleet'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-primary"
              style={{ fontSize: '13px', padding: '10px 18px' }}
            >
              <Plus size={16} /> Add New Car
            </button>
          </div>
        </div>

        {msg && (
          <div className="admin-alert info" role="status" style={{ marginBottom: '20px' }}>
            <CheckCircle size={16} style={{ color: 'var(--success)' }} />
            <span>{msg}</span>
          </div>
        )}

        {/* Stats Row */}
        <div className="admin-stats-grid">
          <div className="card admin-stat-card">
            <div className="admin-stat-top">
              <span className="admin-stat-label">Total Fleet</span>
              <Car size={16} className="admin-stat-icon" />
            </div>
            <div className="admin-stat-value" style={{ color: 'var(--accent)' }}>
              {totalCars}
            </div>
          </div>
          <div className="card admin-stat-card">
            <div className="admin-stat-top">
              <span className="admin-stat-label">Available Cars</span>
              <CheckCircle size={16} className="admin-stat-icon" style={{ color: 'var(--success)' }} />
            </div>
            <div className="admin-stat-value" style={{ color: 'var(--success)' }}>
              {availableCars}
            </div>
          </div>
          <div className="card admin-stat-card">
            <div className="admin-stat-top">
              <span className="admin-stat-label">Pending Requests</span>
              <Clock size={16} className="admin-stat-icon" style={{ color: 'var(--warning)' }} />
            </div>
            <div className="admin-stat-value" style={{ color: 'var(--warning)' }}>
              {pendingBookings}
            </div>
          </div>
          <div className="card admin-stat-card">
            <div className="admin-stat-top">
              <span className="admin-stat-label">Total Bookings</span>
              <ClipboardList size={16} className="admin-stat-icon" />
            </div>
            <div className="admin-stat-value">{bookings.length}</div>
          </div>
        </div>

        {/* Fleet Cars Table Tab */}
        {activeTab === 'cars' && (
          <div
            tabIndex={0}
            role="region"
            aria-label="Fleet vehicles table"
            className="admin-table-wrap"
          >
            {loading ? (
              <div className="loading-box">Loading fleet vehicles...</div>
            ) : cars.length === 0 ? (
              <div className="empty-box">
                <h3>No vehicles in fleet</h3>
                <p>Add a vehicle or seed the initial fleet to get started.</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Vehicle</th>
                    <th scope="col">Category</th>
                    <th scope="col">Specs</th>
                    <th scope="col">Rate / Day</th>
                    <th scope="col">Bookings</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.map((car) => (
                    <tr key={car.id}>
                      <td className="admin-td-vehicle">
                        <div className="car-cell">
                          <img src={car.image} alt={car.name} className="car-cell-thumb" />
                          <div>
                            <div className="car-cell-name">{car.name}</div>
                            <div className="car-cell-sub">{car.mileageLimit}</div>
                          </div>
                        </div>
                      </td>
                      <td data-label="Category">
                        <span className="badge">{car.category}</span>
                      </td>
                      <td data-label="Specs">
                        <div className="car-specs-row" style={{ margin: 0 }}>
                          <span><Users size={13} /> {car.seats}</span>
                          <span>
                            {car.fuel === 'Electric' ? <BatteryCharging size={13} /> : <Fuel size={13} />}
                            {car.fuel}
                          </span>
                          <span><Settings2 size={13} /> {car.transmission}</span>
                        </div>
                      </td>
                      <td data-label="Rate / Day" className="tabular-nums" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                        {formatINR(car.pricePerDay)}
                      </td>
                      <td data-label="Bookings" className="tabular-nums" style={{ fontWeight: 600 }}>
                        {car.bookingCount || 0}
                      </td>
                      <td data-label="Status">
                        <span className={`status-pill ${car.available ? 'available' : 'unavailable'}`}>
                          {car.available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td data-label="Actions">
                        <div className="actions-cell">
                          <button
                            type="button"
                            onClick={() => toggleAvailability(car.id)}
                            className="btn-outline"
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                          >
                            {car.available ? 'Mark Busy' : 'Mark Ready'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Delete ${car.name}?`)) removeCar(car.id);
                            }}
                            className="icon-btn"
                            title={`Delete ${car.name}`}
                            aria-label={`Delete ${car.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div>
            {bookingsLoading ? (
              <div className="loading-box">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="card empty-box">
                <h3>No booking requests found</h3>
                <p>New customer requests will show up here</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {bookings.map((b) => (
                  <div key={b._id} className="card admin-booking-card">
                    <div className="admin-booking-info">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{b.carName}</h3>
                        <span className={`status-pill ${b.status.toLowerCase()}`}>
                          {b.status}
                        </span>
                      </div>
                      <div className="admin-booking-meta">
                        <span>
                          <User size={14} /> <strong style={{ color: 'var(--text)' }}>{b.fullName}</strong>
                        </span>
                        <span>
                          <Phone size={14} /> {b.phone}
                        </span>
                        <span>
                          <CreditCard size={14} /> Licence: {b.license}
                        </span>
                        <span>
                          <MapPin size={14} /> Delivery: {b.address}
                        </span>
                        <span>
                          <Calendar size={14} /> {b.pickupDate} to {b.returnDate} ({b.days} days)
                        </span>
                      </div>
                    </div>

                    <div className="admin-booking-right">
                      <div
                        className="tabular-nums"
                        style={{
                          fontSize: '22px',
                          fontWeight: 800,
                          color: 'var(--accent)',
                        }}
                      >
                        {formatINR(b.totalCost)}
                      </div>
                      <div className="admin-booking-actions">
                        <select
                          value={b.status}
                          onChange={(e) => handleUpdateStatus(b._id, e.target.value)}
                          className="admin-select"
                          aria-label={`Booking status for ${b.fullName}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const message = `Hello ${b.fullName}, regarding your DriveMate rental for ${b.carName}...`;
                            const url = buildWhatsAppWebUrl(b.phone, message);
                            if (!url) {
                              alert('Customer phone number is missing or invalid.');
                              return;
                            }
                            window.open(url, '_blank', 'noopener,noreferrer');
                          }}
                          className="btn-primary"
                          style={{ fontSize: '12px', padding: '8px 14px' }}
                        >
                          <MessageCircle size={14} /> WhatsApp
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="admin-mobile-nav" aria-label="Admin mobile navigation">
        <button
          type="button"
          onClick={() => setActiveTab('cars')}
          className={`admin-mobile-btn ${activeTab === 'cars' ? 'active' : ''}`}
        >
          <Car size={18} />
          <span>Fleet</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('bookings');
            fetchBookings();
          }}
          className={`admin-mobile-btn ${activeTab === 'bookings' ? 'active' : ''}`}
        >
          <ClipboardList size={18} />
          <span>Bookings</span>
        </button>
        <Link href="/admin/prices" className="admin-mobile-btn">
          <IndianRupee size={18} />
          <span>Prices</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="admin-mobile-btn"
          style={{ color: 'var(--danger)' }}
          aria-label="Logout"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </nav>

      {/* Add Car Modal */}
      {showAddModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-card" role="dialog" aria-modal="true" aria-labelledby="add-car-title">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 id="add-car-title" style={{ fontSize: '20px', fontWeight: 800 }}>
                Add New Vehicle to Fleet
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="icon-btn"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCar} className="form-fields-wrap">
              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="new-car-name">Vehicle Name *</label>
                  <input
                    id="new-car-name"
                    type="text"
                    placeholder="e.g. BMW M4 Competition"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="new-car-cat">Category *</label>
                  <select
                    id="new-car-cat"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '12px' }}>
                <div className="form-field">
                  <label htmlFor="new-car-price">Price/Day (₹) *</label>
                  <input
                    id="new-car-price"
                    type="number"
                    placeholder="2500"
                    value={form.pricePerDay}
                    onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="new-car-seats">Seats</label>
                  <input
                    id="new-car-seats"
                    type="number"
                    value={form.seats}
                    onChange={(e) => setForm({ ...form, seats: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="new-car-fuel">Fuel Type</label>
                  <select
                    id="new-car-fuel"
                    value={form.fuel}
                    onChange={(e) => setForm({ ...form, fuel: e.target.value })}
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label htmlFor="new-car-trans">Transmission</label>
                  <select
                    id="new-car-trans"
                    value={form.transmission}
                    onChange={(e) => setForm({ ...form, transmission: e.target.value })}
                  >
                    <option value="Auto">Auto</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="new-car-img">Image URL / Upload</label>
                  <input
                    id="new-car-img"
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                  />
                </div>
              </div>

              <div
                style={{
                  background: 'var(--surface-alt)',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px dashed var(--border)',
                }}
              >
                <label
                  htmlFor="new-car-upload"
                  style={{
                    fontSize: '12px',
                    color: 'var(--muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <Camera size={16} style={{ color: 'var(--accent)' }} />
                  <span>Upload image from your computer (PNG/JPG/WEBP):</span>
                </label>
                <input
                  id="new-car-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ marginTop: '8px', fontSize: '13px', width: '100%', maxWidth: '100%' }}
                />
                {uploading && (
                  <span style={{ color: 'var(--accent)', fontSize: '12px', display: 'block', marginTop: '4px' }}>
                    Uploading image...
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="new-car-desc">Description</label>
                <textarea
                  id="new-car-desc"
                  rows={3}
                  placeholder="Brief description of vehicle comfort, features and condition..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-outline"
                  style={{ flex: 1, padding: '12px' }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1, padding: '12px' }}>
                  Save Car
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
