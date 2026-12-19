import React, { useMemo, useState } from 'react';
import { Scale, X } from 'lucide-react';
import { UNITS, canConvertUnits, convertQuantity } from '../data/units.js';
import { formatCurrency } from '../utils/format.js';

export default function PriceCompareModal({ onClose }) {
  const [optA, setOptA] = useState({ qty: '300', unit: 'g', price: '5.00' });
  const [optB, setOptB] = useState({ qty: '1', unit: 'kg', price: '15.00' });

  const comparison = useMemo(() => {
    const qA = parseFloat(optA.qty) || 0;
    const pA = parseFloat(optA.price) || 0;
    const qB = parseFloat(optB.qty) || 0;
    const pB = parseFloat(optB.price) || 0;

    if (qA <= 0 || pA <= 0 || qB <= 0 || pB <= 0) return null;

    const compatible = canConvertUnits(optA.unit, optB.unit);
    // Normaliza B para a unidade de A quando possível (ou para a maior unidade da família)
    let baseUnit = optA.unit;
    if (compatible) {
      if (optA.unit === 'g' || optB.unit === 'g') baseUnit = 'kg';
      if (optA.unit === 'ml' || optB.unit === 'ml') baseUnit = 'L';
    }

    const normQtyA = compatible ? convertQuantity(qA, optA.unit, baseUnit) : qA;
    const normQtyB = compatible ? convertQuantity(qB, optB.unit, baseUnit) : qB;

    const unitPriceA = normQtyA > 0 ? pA / normQtyA : 0;
    const unitPriceB = normQtyB > 0 ? pB / normQtyB : 0;

    let winner = 'tie';
    let savingsPct = 0;
    if (Math.abs(unitPriceA - unitPriceB) > 0.001) {
      if (unitPriceA < unitPriceB) {
        winner = 'A';
        savingsPct = ((unitPriceB - unitPriceA) / unitPriceB) * 100;
      } else {
        winner = 'B';
        savingsPct = ((unitPriceA - unitPriceB) / unitPriceA) * 100;
      }
    }

    return {
      compatible,
      baseUnit,
      unitPriceA,
      unitPriceB,
      winner,
      savingsPct,
    };
  }, [optA, optB]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Scale size={20} />
            Calculadora de Custo-Benefício
          </h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Compare duas embalagens diferentes (ex: 300 g a R$ 5,00 vs 1 kg a R$ 15,00) para saber qual compensa mais.
        </p>

        <div className="form-grid form-grid-2">
          <div className="card" style={{ background: 'var(--bg-app)' }}>
            <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: 8 }}>Opção A</strong>
            <div className="form-grid">
              <div className="field">
                <label>Quantidade / Peso</label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input"
                  value={optA.qty}
                  onChange={(e) => setOptA({ ...optA, qty: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Unidade</label>
                <select
                  className="select"
                  value={optA.unit}
                  onChange={(e) => setOptA({ ...optA, unit: e.target.value })}
                >
                  {UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  className="input"
                  value={optA.price}
                  onChange={(e) => setOptA({ ...optA, price: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="card" style={{ background: 'var(--bg-app)' }}>
            <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: 8 }}>Opção B</strong>
            <div className="form-grid">
              <div className="field">
                <label>Quantidade / Peso</label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input"
                  value={optB.qty}
                  onChange={(e) => setOptB({ ...optB, qty: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Unidade</label>
                <select
                  className="select"
                  value={optB.unit}
                  onChange={(e) => setOptB({ ...optB, unit: e.target.value })}
                >
                  {UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  className="input"
                  value={optB.price}
                  onChange={(e) => setOptB({ ...optB, price: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {comparison && (
          <div
            className="card"
            style={{
              background: comparison.winner === 'tie' ? 'var(--bg-subtle)' : 'var(--success-soft)',
              borderColor: comparison.winner === 'tie' ? 'var(--border)' : 'var(--success)',
            }}
          >
            {!comparison.compatible && optA.unit !== optB.unit && (
              <div style={{ fontSize: '0.78rem', color: 'var(--warning)', marginBottom: 6, fontWeight: 600 }}>
                Atenção: unidades diferentes ({optA.unit} e {optB.unit}) sem conversão automática.
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span className="tabular">
                Opção A: <strong>{formatCurrency(comparison.unitPriceA)}/{comparison.compatible ? comparison.baseUnit : optA.unit}</strong>
              </span>
              <span className="tabular">
                Opção B: <strong>{formatCurrency(comparison.unitPriceB)}/{comparison.compatible ? comparison.baseUnit : optB.unit}</strong>
              </span>
            </div>
            <div style={{ marginTop: 8, fontWeight: 800, fontSize: '0.95rem' }}>
              {comparison.winner === 'tie'
                ? 'Mesmo custo-benefício!'
                : `Opção ${comparison.winner} é ${comparison.savingsPct.toFixed(1)}% mais barata!`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
