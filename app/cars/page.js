import { Suspense } from 'react';
import BrowsePage from './BrowsePage';

export default function CarsPage() {
  return (
    <Suspense fallback={<div className="loading-box" style={{ padding: '160px 24px' }}>Loading rental cars...</div>}>
      <BrowsePage />
    </Suspense>
  );
}
