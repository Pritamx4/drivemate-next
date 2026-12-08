'use client';

import Link from 'next/link';
import { CheckCircle, Search, ArrowLeft } from 'lucide-react';

export default function ConfirmationPage() {
  return (
    <main className="confirmation-page">
      <div className="container" style={{ maxWidth: '580px' }}>
        <div className="card confirmation-card animate-fade-up">
          <div className="confirmation-icon">
            <CheckCircle size={36} />
          </div>

          <h1>Request Sent!</h1>
          <p style={{ color: 'var(--muted)', fontSize: '16px', lineHeight: '1.6', marginBottom: '28px' }}>
            We have forwarded your booking request directly to our team via WhatsApp.
          </p>

          <div className="confirmation-steps-box">
            <h3>What happens next?</h3>
            <ul>
              <li style={{ marginBottom: '8px' }}>
                Our operations manager reviews the car availability for your requested dates.
              </li>
              <li style={{ marginBottom: '8px' }}>
                You will receive confirmation & pickup location details on WhatsApp.
              </li>
              <li>
                Documentation and security deposit are handled transparently upon vehicle hand-off.
              </li>
            </ul>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link href="/cars" className="btn-primary" style={{ flex: 1, padding: '14px' }}>
              <Search size={18} /> Browse More Cars
            </Link>
          </div>

          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '24px',
              color: 'var(--muted)',
              fontSize: '14px',
            }}
          >
            <ArrowLeft size={15} /> Back to Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
