import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { roundQty } from '../../data/units.js';
import { parseDecimal } from '../../utils/format.js';
import { blurOnEnter } from '../../utils/keyboard.js';

/**
 * Campo numérico com botões − / + grandes para o polegar.
 * O valor é texto (aceita vírgula), convertido com parseDecimal.
 */
export default function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  suffix = '',
  label,
  size = 'md', // 'md' | 'sm'
}) {
  const num = parseDecimal(value);

  function bump(delta) {
    const next = Math.max(min, roundQty(num + delta));
    onChange(String(next).replace('.', ','));
  }

  return (
    <div className={`stepper stepper-${size}`} role="group" aria-label={label}>
      <button
        type="button"
        className="stepper-btn"
        onClick={() => bump(-step)}
        disabled={num <= min}
        aria-label={`Diminuir ${label || ''}`.trim()}
      >
        <Minus size={18} />
      </button>
      <label className="stepper-field">
        <input
          type="text"
          inputMode="decimal"
          enterKeyHint="done"
          onKeyDown={blurOnEnter}
          className="stepper-input tabular"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.,]/g, ''))}
          onFocus={(e) => e.target.select()}
          aria-label={label}
        />
        {suffix && <span className="stepper-suffix">{suffix}</span>}
      </label>
      <button
        type="button"
        className="stepper-btn"
        onClick={() => bump(step)}
        aria-label={`Aumentar ${label || ''}`.trim()}
      >
        <Plus size={18} />
      </button>
    </div>
  );
}
