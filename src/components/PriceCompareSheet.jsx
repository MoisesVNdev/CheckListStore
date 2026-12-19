import React, { useMemo, useState } from 'react';
import { Scale, Trophy } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import { canConvertUnits, convertQuantity } from '../data/units.js';

// Só as unidades que fazem sentido para comparar preço (as demais contam como "un").
const COMPARE_UNITS = ['g', 'kg', 'un', 'ml', 'L'];
import { formatCurrency, parseDecimal } from '../utils/format.js';

function Option({ label, value, onChange, winner }) {
  return (
    <div className={`compare-option ${winner ? 'winner' : ''}`}>
      <div className="compare-option-head">
        <strong>{label}</strong>
        {winner && <Trophy size={18} className="compare-trophy" aria-label="Compensa mais" />}
      </div>
      <label className="field-label" htmlFor={`qty-${label}`}>
        Tamanho
      </label>
      <input
        id={`qty-${label}`}
        type="text"
        inputMode="decimal"
        className="input tabular"
        value={value.qty}
        onChange={(e) => onChange({ ...value, qty: e.target.value })}
      />
      <div className="unit-grid" role="radiogroup" aria-label={`Unidade da ${label}`}>
        {COMPARE_UNITS.map((u) => (
          <button
            key={u}
            type="button"
            role="radio"
            aria-checked={value.unit === u}
            className={`unit-btn ${value.unit === u ? 'active' : ''}`}
            onClick={() => onChange({ ...value, unit: u })}
          >
            {u}
          </button>
        ))}
      </div>
      <label className="field-label" htmlFor={`price-${label}`}>
        Preço
      </label>
      <div className="money-input">
        <span>R$</span>
        <input
          id={`price-${label}`}
          type="text"
          inputMode="decimal"
          className="tabular"
          value={value.price}
          onChange={(e) => onChange({ ...value, price: e.target.value })}
        />
      </div>
    </div>
  );
}

/** Calculadora: qual embalagem sai mais barata por kg/L/unidade. */
export default function PriceCompareSheet({ onClose }) {
  const [optA, setOptA] = useState({ qty: '300', unit: 'g', price: '5,00' });
  const [optB, setOptB] = useState({ qty: '1', unit: 'kg', price: '15,00' });

  const result = useMemo(() => {
    const qA = parseDecimal(optA.qty);
    const pA = parseDecimal(optA.price);
    const qB = parseDecimal(optB.qty);
    const pB = parseDecimal(optB.price);
    if (qA <= 0 || pA <= 0 || qB <= 0 || pB <= 0) return null;

    const compatible = canConvertUnits(optA.unit, optB.unit);
    let baseUnit = optA.unit;
    if (compatible) {
      if ([optA.unit, optB.unit].some((u) => u === 'g' || u === 'kg')) baseUnit = 'kg';
      if ([optA.unit, optB.unit].some((u) => u === 'ml' || u === 'L')) baseUnit = 'L';
    }
    const priceA = pA / (compatible ? convertQuantity(qA, optA.unit, baseUnit) : qA);
    const priceB = pB / (compatible ? convertQuantity(qB, optB.unit, baseUnit) : qB);
    let winner = 'tie';
    let savingsPct = 0;
    if (Math.abs(priceA - priceB) > 0.001) {
      winner = priceA < priceB ? 'A' : 'B';
      savingsPct = (Math.abs(priceA - priceB) / Math.max(priceA, priceB)) * 100;
    }
    return { compatible, baseUnit, priceA, priceB, winner, savingsPct };
  }, [optA, optB]);

  const unitA = result?.compatible ? result.baseUnit : optA.unit;
  const unitB = result?.compatible ? result.baseUnit : optB.unit;

  return (
    <BottomSheet
      title="Qual compensa mais?"
      subtitle="Compare duas embalagens pelo preço por kg, litro ou unidade."
      icon={<Scale size={20} />}
      onClose={onClose}
      footer={
        <div className={`compare-result ${result && result.winner !== 'tie' ? 'has-winner' : ''}`}>
          {!result ? (
            <span>Preencha tamanho e preço das duas opções.</span>
          ) : (
            <>
              <div className="compare-result-prices tabular">
                <span>
                  A: <strong>{formatCurrency(result.priceA)}</strong>/{unitA}
                </span>
                <span>
                  B: <strong>{formatCurrency(result.priceB)}</strong>/{unitB}
                </span>
              </div>
              <strong className="compare-result-verdict">
                {result.winner === 'tie'
                  ? 'Dá no mesmo.'
                  : `Opção ${result.winner} é ${result.savingsPct.toFixed(0)}% mais barata`}
              </strong>
              {!result.compatible && optA.unit !== optB.unit && (
                <small>Unidades diferentes ({optA.unit} e {optB.unit}): compare com cuidado.</small>
              )}
            </>
          )}
        </div>
      }
    >
      <div className="compare-grid">
        <Option label="Opção A" value={optA} onChange={setOptA} winner={result?.winner === 'A'} />
        <Option label="Opção B" value={optB} onChange={setOptB} winner={result?.winner === 'B'} />
      </div>
    </BottomSheet>
  );
}
