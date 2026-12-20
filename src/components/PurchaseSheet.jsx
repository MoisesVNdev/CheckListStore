import { blurOnEnter } from '../utils/keyboard.js';
import React, { useMemo, useState } from 'react';
import { Check, ChevronRight, Package, Store, TrendingDown, TrendingUp } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import { StorePickSheet } from './ChoiceSheets.jsx';
import Stepper from './ui/Stepper.jsx';
import { ProductIcon } from '../data/productIcons.jsx';
import { computePurchaseEntry, getCompatibleUnits, getUnitMeta, roundQty, unitName } from '../data/units.js';
import { formatCurrency, formatQty, toInputDecimal } from '../utils/format.js';

/**
 * Gaveta para registrar quantidade, preço e mercado de um item da lista.
 * O preço anterior aparece como referência e a diferença é calculada na hora.
 */
export default function PurchaseSheet({ product, draft, priceInfo, stores, onSave, onClose }) {
  const needed = Math.max(0, roundQty(product.minQty - product.currentQty));
  const compatibleUnits = getCompatibleUnits(product.unit);
  const canConvert = compatibleUnits.length > 1;
  const unitMeta = getUnitMeta(product.unit);

  const [packCount, setPackCount] = useState(toInputDecimal(draft.packCount));
  const [packSize, setPackSize] = useState(toInputDecimal(draft.packSize || 1));
  const [packUnit, setPackUnit] = useState(draft.packUnit || product.unit);
  const [price, setPrice] = useState(draft.pricePerPack ? toInputDecimal(draft.pricePerPack) : '');
  const [storeId, setStoreId] = useState(draft.storeId || '');
  const [showStores, setShowStores] = useState(false);
  const chosenStore = stores.find((st) => st.id === storeId) || null;
  const [showPack, setShowPack] = useState(
    packUnit !== product.unit || Number(draft.packSize || 1) !== 1
  );

  const effectiveSize = showPack ? packSize : '1';
  const effectiveUnit = showPack ? packUnit : product.unit;

  const calc = useMemo(
    () =>
      computePurchaseEntry({
        packCount,
        packSize: effectiveSize,
        packUnit: effectiveUnit,
        pricePerPack: price,
        productUnit: product.unit,
      }),
    [packCount, effectiveSize, effectiveUnit, price, product.unit]
  );

  const refPrice = priceInfo.refPrice;
  const diffPct =
    refPrice && calc.normalizedUnitPrice > 0
      ? ((calc.normalizedUnitPrice - refPrice) / refPrice) * 100
      : null;

  const priceLabel = showPack
    ? 'Preço por embalagem'
    : `Preço por ${unitMeta.short}`;

  function buildDraft(checked) {
    return {
      ...draft,
      checked,
      packCount,
      packSize: effectiveSize,
      packUnit: effectiveUnit,
      pricePerPack: price,
      storeId,
    };
  }

  const subtitle = [
    needed > 0 ? `Falta ${formatQty(needed, product.unit)}` : 'Item extra',
    refPrice !== null ? `antes ${formatCurrency(refPrice)}/${product.unit}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
    <BottomSheet
      title={product.name}
      subtitle={subtitle}
      icon={<ProductIcon icon={product.icon} customImage={product.customImage} size={40} />}
      onClose={onClose}
      footer={
        draft.checked ? (
          <>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => onSave(buildDraft(false))}>
              Tirar do carrinho
            </button>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onSave(buildDraft(true))}>
              Atualizar
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => onSave(buildDraft(false))}>
              Só anotar
            </button>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => onSave(buildDraft(true))}>
              <Check size={20} strokeWidth={3} />
              Pôr no carrinho
            </button>
          </>
        )
      }
    >
      <div className="purchase-grid">
        <div>
          <span className="field-label">{showPack ? 'Embalagens' : `Quantidade (${unitMeta.short})`}</span>
          <Stepper
            value={packCount}
            onChange={setPackCount}
            step={showPack ? 1 : unitMeta.step}
            label="Quantidade"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="purchase-price">
            {priceLabel}
          </label>
          <div className="money-input">
            <span>R$</span>
            <input
              id="purchase-price"
              type="text"
              inputMode="decimal"
              enterKeyHint="done"
              onKeyDown={blurOnEnter}
              placeholder="0,00"
              className="tabular"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^0-9.,]/g, ''))}
            />
          </div>
        </div>
      </div>

      {canConvert && (
        <div className="pack-box">
          <button
            type="button"
            className={`pack-toggle ${showPack ? 'on' : ''}`}
            onClick={() => setShowPack((v) => !v)}
            aria-expanded={showPack}
          >
            <Package size={18} />
            <span>
              Embalagem diferente
              <small>Ex.: 3 pacotes de 300 g num produto em kg</small>
            </span>
            <span className="switch" aria-hidden="true" />
          </button>
          {showPack && (
            <div className="pack-fields">
              <div>
                <span className="field-label">Tamanho da embalagem</span>
                <Stepper value={packSize} onChange={setPackSize} step={packUnit === 'g' || packUnit === 'ml' ? 50 : 0.5} label="Tamanho da embalagem" />
              </div>
              <div>
                <span className="field-label">Unidade da embalagem</span>
                <div className="unit-grid" role="radiogroup" aria-label="Unidade da embalagem">
                  {compatibleUnits.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      role="radio"
                      aria-checked={packUnit === u.id}
                      className={`unit-tile ${packUnit === u.id ? 'selected' : ''}`}
                      onClick={() => setPackUnit(u.id)}
                    >
                      <strong>{u.short}</strong>
                      <span>{unitName(u.id)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {stores.length > 0 && (
        <div>
          <span className="field-label">Mercado</span>
          <button type="button" className="select-field" onClick={() => setShowStores(true)} aria-haspopup="dialog">
            <span className={`store-code ${chosenStore ? '' : 'all'}`}>{chosenStore ? chosenStore.code : <Store size={16} />}</span>
            <span className="select-field-value">{chosenStore ? chosenStore.name : 'Qualquer mercado'}</span>
            <span className="select-field-action">Trocar</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="purchase-summary">
        <div>
          <span className="purchase-summary-label">Total</span>
          <strong className="purchase-summary-total tabular">{formatCurrency(calc.totalPaid)}</strong>
        </div>
        <div className="purchase-summary-side">
          <span className="tabular">
            +{formatQty(calc.addedInProductUnit, product.unit)} no estoque
          </span>
          {calc.normalizedUnitPrice > 0 && (
            <span className="tabular">
              {formatCurrency(calc.normalizedUnitPrice)}/{product.unit}
            </span>
          )}
          {diffPct !== null && Math.abs(diffPct) >= 0.5 && (
            <span className={`trend-pill ${diffPct > 0 ? 'up' : 'down'}`}>
              {diffPct > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {diffPct > 0 ? '+' : ''}
              {diffPct.toFixed(0)}% vs antes
            </span>
          )}
        </div>
      </div>
    </BottomSheet>
    {showStores && (
      <StorePickSheet
        stores={stores}
        value={storeId}
        onPick={(id) => {
          setStoreId(id);
          setShowStores(false);
        }}
        onClose={() => setShowStores(false)}
      />
    )}
    </>
  );
}
