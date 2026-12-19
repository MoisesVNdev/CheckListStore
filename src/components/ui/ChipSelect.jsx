import React from 'react';

/** Grupo de chips de escolha única (unidade, mercado, categoria...). */
export default function ChipSelect({ options, value, onChange, label, wrap = true }) {
  return (
    <div className={`chip-select ${wrap ? 'wrap' : 'scroll'}`} role="radiogroup" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          className={`chip ${value === opt.value ? 'active' : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.dot && <span className="chip-dot" style={{ background: opt.dot }} />}
          {opt.label}
        </button>
      ))}
    </div>
  );
}
