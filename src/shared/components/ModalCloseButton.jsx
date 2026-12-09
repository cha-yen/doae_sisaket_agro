import React from 'react';
import { X } from 'lucide-react';
import Tooltip from './Tooltip.jsx';

export default function ModalCloseButton({ onClick, label = 'ปิดหน้าต่าง' }) {
  return (
    <Tooltip content={label} position="bottom-end">
      <button
        type="button"
        onClick={onClick}
        className="group w-9 h-9 rounded-full bg-rose-50 border border-rose-200/80 text-rose-500 hover:bg-rose-600 hover:text-white hover:border-rose-600 flex items-center justify-center transition-all duration-200 hover:shadow-[0_4px_12px_rgba(244,63,94,0.35)] active:scale-95 cursor-pointer shrink-0"
        aria-label={label}
      >
        <X className="w-4 h-4 transition-transform duration-200 group-hover:rotate-90" />
      </button>
    </Tooltip>
  );
}
