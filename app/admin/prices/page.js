'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCars, formatINR } from '@/context/CarContext';

const emptySubscribe = () => () => {};
const hasAdminToken = () =>
  typeof window !== 'undefined' && Boolean(window.localStorage.getItem('dm_admin_token'));

export default function AdminVehiclePricesPage() {
  const router = useRouter();
  const { cars, loading, updateCar } = useCars();
  const authorized = useSyncExternalStore(emptySubscribe, hasAdminToken, () => false);
  const [prices, setPrices] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('dm_admin_token')) {
      router.replace('/admin-login');
    }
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
      setPrices((prev) => {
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
    <main style={{ paddingTop: '96px', minHeight: '100vh', paddingBottom: '80px', background: 'var(--bg)' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <div style={{ marginBottom: '24px' }}>
          <Link href="/admin" className="btn-outline" style={{ padding: '10px 16px' }}>
            <ArrowLeft size={16} /> Back to Admin Dashboard
          </Link>
        </div>

        <header style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '30px', fontWeight: 800 }}>
            Vehicle <span className="gradient-text">Pricing</span>
          </h1>
          <p style={{ color: 'var(--muted)' }}>
            Change a vehicle&apos;s daily rental price whenever you need to.
          </p>
        </header>

        {message && (
          <div className="admin-alert info" role="status" style={{ marginBottom: '20px' }}>
            {message}
          </div>
        )}

        {loading ? (
          <p style={{ color: 'var(--muted)' }}>Loading vehicles...</p>
        ) : cars.length === 0 ? (
          <div className="card" style={{ padding: '24px' }}>No vehicles found.</div>
        ) : (
          <div style={{ display: 'grid', gap: '14px' }}>
            {cars.map((car) => (
              <form
                key={car.id}
                className="card admin-price-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSavePrice(car);
                }}
              >
                <div>
                  <h2 style={{ fontSize: '17px', fontWeight: 700 }}>{car.name}</h2>
                  <span className="tabular-nums" style={{ color: 'var(--muted)', fontSize: '13px' }}>
                    Current price: {formatINR(car.pricePerDay)}/day
                  </span>
                </div>
                <label className="form-field" style={{ color: 'var(--muted)', fontSize: '12px', fontWeight: 600 }}>
                  New daily price (₹)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={prices[car.id] ?? String(car.pricePerDay)}
                    onChange={(event) => setPrices((prev) => ({ ...prev, [car.id]: event.target.value }))}
                    required
                  />
                </label>
                <button
                  type="submit"
                  className="btn-primary admin-price-save-btn"
                  disabled={savingId === car.id}
                >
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
