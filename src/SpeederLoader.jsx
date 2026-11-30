/*
From Uiverse.io by anand_4957 - https://uiverse.io/anand_4957/moody-ladybug-99
MIT License, Copyright (c) anand_4957 (Anand Kotadiya)
*/

import React from 'react';
import './SpeederLoader.css';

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
