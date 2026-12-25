import React, { useEffect, useState } from 'react';

export default function Tooltip({
  content,
  children,
  position = 'top',
  className = '',
  as: Component = 'div'
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!visible) return undefined;
    const handleKeyDown = e => {
      if (e.key === 'Escape') {
        setVisible(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible]);

  if (!content) return children;

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    'bottom-end': 'top-full right-0 mt-2',
    'bottom-start': 'top-full left-0 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2'
  };

  const isShort = typeof content === 'string' && content.length < 32;

  return (
    <Component
      className={`relative ${className} ${visible ? 'z-40' : ''}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          role="tooltip"
          className={`absolute z-50 pointer-events-none px-3.5 py-1.5 rounded-xl bg-white/95 backdrop-blur-md text-slate-700 text-[11.5px] font-semibold leading-snug shadow-[0_14px_34px_-6px_rgba(15,23,42,0.14),0_4px_12px_-2px_rgba(15,23,42,0.05)] border border-slate-100/90 text-center animate-fadeIn ${
            isShort ? 'whitespace-nowrap' : 'w-max max-w-[280px] sm:max-w-[320px] whitespace-normal'
          } ${positionClasses[position] || positionClasses.top}`}
        >
          {content}
        </div>
      )}
    </Component>
  );
}
