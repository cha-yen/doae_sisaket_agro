import React from 'react';
import '../../styles/SpeederLoader.css';

export default function SpeederLoader({ color = '#34d399', className = '' }) {
  return (
    <div
      className={`speeder-container ${className}`}
      style={{ '--speeder-color': color }}
      role="progressbar"
      aria-label="Loading animation"
    >
      <div className="speeder-loader">
        <span>
          <span />
          <span />
          <span />
          <span />
        </span>
        <div className="speeder-base">
          <span />
          <div className="speeder-face" />
        </div>
      </div>
      <div className="speeder-longfazers">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
