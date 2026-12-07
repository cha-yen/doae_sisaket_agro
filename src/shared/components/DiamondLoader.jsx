import React from 'react';
import '../styles/DiamondLoader.css';

const PETALS = Array.from({ length: 12 }, (_, idx) => idx + 1);

export default function DiamondLoader({ className = '' }) {
  return (
    <div
      className={`diamond-loader-wrap ${className}`}
      role="progressbar"
      aria-label="กำลังเปิดระบบ"
    >
      <figure className="diamond-loader-figure">
        {PETALS.map(i => (
          <div key={i} style={{ '--i': i }} />
        ))}
      </figure>
    </div>
  );
}
