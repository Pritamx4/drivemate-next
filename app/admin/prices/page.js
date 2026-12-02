'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCars, formatINR } from '@/context/CarContext';

export default function AdminVehiclePricesPage() {
  const router = useRouter();
  const { cars, loading, updateCar } = useCars();
  const [authorized, setAuthorized] = useState(false);
  const [prices, setPrices] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('dm_admin_token')) {
      router.replace('/admin-login');
      return;
    }
    setAuthorized(true);
  }, [router]);

  const handleSavePrice = async (car) => {
    const rawPrice = prices[car.id] ?? String(car.pricePerDay);
    const pricePerDay = Number(rawPrice);
    if (!Number.isFinite(pricePerDay) || pricePerDay <= 0) {
      setMessage('Enter a valid price greater than zero.');
      return;
    }

    setSavingId(car.id);
    setMessage('');
    const success = await updateCar(car.id, { pricePerDay });
    setSavingId(null);

    if (success) {
      setPrices(prev => {
        const next = { ...prev };
        delete next[car.id];
        return next;
      });
      setMessage(`${car.name} price updated to ${formatINR(pricePerDay)} per day.`);
    } else {
      setMessage(`Could not update ${car.name}. Please try again.`);
    }
  };

  if (!authorized) return null;

  return (
    <main style={{ paddingTop: '100px', minHeight: '100vh', paddingBottom: '80px', background: '#050505' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <Link href="/admin" className="btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '24px', padding: '10px 16px' }}>
          <ArrowLeft size={16} /> Back to Admin Dashboard
        </Link>

        <header style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Vehicle <span className="gradient-text">Pricing</span></h1>
          <p style={{ color: 'var(--text-muted)' }}>Change a vehicle’s daily rental price whenever you need to.</p>
        </header>

        {message && (
          <div role="status" style={{ padding: '12px 16px', marginBottom: '20px', borderRadius: '8px', background: 'rgba(0, 212, 255, 0.12)', color: '#fff' }}>
            {message}
          </div>
        )}

        {loading ? (
          <p style={{ color: '#aaa' }}>Loading vehicles...</p>
        ) : cars.length === 0 ? (
          <div className="card" style={{ padding: '24px' }}>No vehicles found.</div>
        ) : (
          <div style={{ display: 'grid', gap: '14px' }}>
            {cars.map(car => (
              <form
                key={car.id}
                className="card"
                onSubmit={event => { event.preventDefault(); handleSavePrice(car); }}
                style={{ padding: '18px 20px', borderRadius: '14px', display: 'grid', gridTemplateColumns: 'minmax(150px, 1fr) minmax(150px, 220px) auto', alignItems: 'end', gap: '16px' }}
              >
                <div>
                  <h2 style={{ fontSize: '17px', fontWeight: 700 }}>{car.name}</h2>
                  <span style={{ color: '#999', fontSize: '13px' }}>Current price: {formatINR(car.pricePerDay)}/day</span>
                </div>
                <label style={{ color: '#aaa', fontSize: '12px' }}>
                  New daily price (₹)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={prices[car.id] ?? String(car.pricePerDay)}
                    onChange={event => setPrices(prev => ({ ...prev, [car.id]: event.target.value }))}
                    required
                    style={{ display: 'block', width: '100%', marginTop: '6px', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: '#111', color: '#fff' }}
                  />
                </label>
                <button type="submit" className="btn-primary" disabled={savingId === car.id} style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                  <Save size={15} /> {savingId === car.id ? 'Saving...' : 'Save Price'}
                </button>
              </form>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
