import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Minus, PackageOpen, Plus, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/categories.js';
import { ProductIcon } from '../data/productIcons.jsx';
import { getUnitMeta, roundQty } from '../data/units.js';
import { formatCurrency, formatQty, parseDecimal, toInputDecimal } from '../utils/format.js';
import { getProductPriceInfo } from '../utils/storage.js';
import ChipSelect from './ui/ChipSelect.jsx';

const normalizeCat = (c) => (c === 'hortifruti' ? 'verduras' : c);

function stockLevel(product) {
  if (product.currentQty < product.minQty) return 'low';
  if (product.currentQty === product.minQty) return 'limit';
  return 'ok';
}

export default function StockTab({
  products,
  activeProfile,
  stores,
  activeStoreFilter,
  settings,
  onNewProduct,
  onEditProduct,
  onUpdateQty,
  onToggleManualBuy,
  onOpenPresets,
}) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [inventoryMode, setInventoryMode] = useState(false);

  const storeMap = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s])), [stores]);

  const profileProducts = useMemo(
    () => products.filter((p) => p.profileId === activeProfile.id),
    [products, activeProfile.id]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profileProducts.filter((p) => {
      if (activeStoreFilter !== 'all' && p.preferredStoreId !== activeStoreFilter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [profileProducts, activeStoreFilter, search]);

  const lowCount = filtered.filter((p) => p.currentQty < p.minQty).length;

  const categoryTabs = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        ...cat,
        count: filtered.filter((i) => normalizeCat(i.category) === cat.id).length,
      })).filter((c) => c.count > 0),
    [filtered]
  );

  const effectiveCategory =
    activeCategory === 'all' || categoryTabs.some((c) => c.id === activeCategory) ? activeCategory : 'all';

  const grouped = useMemo(
    () =>
      CATEGORIES.filter((cat) => effectiveCategory === 'all' || cat.id === effectiveCategory)
        .map((cat) => ({ ...cat, items: filtered.filter((i) => normalizeCat(i.category) === cat.id) }))
        .filter((g) => g.items.length > 0),
    [filtered, effectiveCategory]
  );

  function adjust(product, delta) {
    onUpdateQty(product.id, Math.max(0, roundQty((product.currentQty || 0) + delta)));
  }

  if (profileProducts.length === 0) {
    return (
      <>
        <div className="empty-state">
          <span className="empty-icon">
            <PackageOpen size={28} />
          </span>
          <strong>{activeProfile.name} ainda está vazio</strong>
          <p>Comece com uma lista pronta e ajuste depois, ou cadastre seus produtos um a um.</p>
          <div className="empty-actions">
            <button type="button" className="btn btn-primary" onClick={onOpenPresets}>
              <Sparkles size={18} />
              Usar lista pronta
            </button>
            <button type="button" className="btn btn-secondary" onClick={onNewProduct}>
              <Plus size={18} />
              Cadastrar produto
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="search"
            className="search-input"
            placeholder={`Buscar em ${activeProfile.name}…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          type="button"
          className={`icon-btn filled ${inventoryMode ? 'pressed' : ''}`}
          onClick={() => setInventoryMode((v) => !v)}
          aria-pressed={inventoryMode}
          aria-label="Modo conferência de estoque"
          title="Conferir estoque"
        >
          <ClipboardCheck size={20} />
        </button>
        <button type="button" className="icon-btn filled" onClick={onOpenPresets} aria-label="Usar lista pronta" title="Listas prontas">
          <Sparkles size={20} />
        </button>
      </div>

      {inventoryMode ? (
        <div className="info-banner">
          <ClipboardCheck size={18} />
          <span>
            <strong>Conferência:</strong> digite quanto tem de cada item ou use − / +.
          </span>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setInventoryMode(false)}>
            Concluir
          </button>
        </div>
      ) : (
        <div className="stock-summary">
          <span>
            <strong>{filtered.length}</strong> {filtered.length === 1 ? 'produto' : 'produtos'}
          </span>
          <span className={lowCount ? 'low' : 'ok'}>
            {lowCount ? `${lowCount} abaixo do mínimo` : 'Tudo acima do mínimo'}
          </span>
        </div>
      )}

      {categoryTabs.length > 1 && (
        <ChipSelect
          wrap={false}
          label="Filtrar por categoria"
          value={effectiveCategory}
          onChange={setActiveCategory}
          options={[
            { value: 'all', label: `Tudo · ${filtered.length}` },
            ...categoryTabs.map((c) => ({ value: c.id, label: `${c.name} · ${c.count}`, dot: c.color })),
          ]}
        />
      )}

      {filtered.length === 0 && <p className="muted-text center">Nenhum produto encontrado.</p>}

      {grouped.map((group) => (
        <section key={group.id} className="list-section">
          <h3 className="section-title">
            <span className="category-dot" style={{ background: group.color }} />
            {group.name}
            <span className="section-count">{group.items.length}</span>
          </h3>
          <ul className="card-list">
            {group.items.map((product) => {
              const unitMeta = getUnitMeta(product.unit);
              const level = stockLevel(product);
              const store = product.preferredStoreId ? storeMap[product.preferredStoreId] : null;
              const info = getProductPriceInfo(product, settings.priceRefMode, null);
              const fill = product.minQty > 0 ? Math.min(100, (product.currentQty / product.minQty) * 100) : 100;

              return (
                <li key={product.id} className={`stock-card level-${level}`}>
                  <button
                    type="button"
                    className="stock-card-body"
                    onClick={() => onEditProduct(product)}
                    aria-label={`Editar ${product.name}`}
                  >
                    <ProductIcon icon={product.icon} customImage={product.customImage} size={44} />
                    <span className="shop-card-text">
                      <span className="shop-card-name">{product.name}</span>
                      <span className="shop-card-meta tabular">
                        <span className="stock-qty">
                          {formatQty(product.currentQty, product.unit)}
                          <span className="stock-min"> / mín. {formatQty(product.minQty)}</span>
                        </span>
                        {info.refPrice !== null && (
                          <span className="ref-price">
                            {formatCurrency(info.refPrice)}/{product.unit}
                          </span>
                        )}
                        {store && <span className="store-mini">{store.code}</span>}
                      </span>
                      <span className="level-bar" aria-hidden="true">
                        <span style={{ width: `${fill}%` }} />
                      </span>
                    </span>
                  </button>

                  <div className="stock-card-actions">
                    {inventoryMode ? (
                      <div className="stepper stepper-sm inline">
                        <button type="button" className="stepper-btn" onClick={() => adjust(product, -unitMeta.step)} aria-label={`Diminuir ${product.name}`}>
                          <Minus size={18} />
                        </button>
                        <label className="stepper-field">
                          <input
                            type="text"
                            inputMode="decimal"
                            className="stepper-input tabular"
                            aria-label={`Quantidade de ${product.name}`}
                            defaultValue={toInputDecimal(product.currentQty)}
                            key={product.currentQty}
                            onFocus={(e) => e.target.select()}
                            onBlur={(e) => onUpdateQty(product.id, Math.max(0, parseDecimal(e.target.value)))}
                            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                          />
                        </label>
                        <button type="button" className="stepper-btn" onClick={() => adjust(product, unitMeta.step)} aria-label={`Aumentar ${product.name}`}>
                          <Plus size={18} />
                        </button>
                      </div>
                    ) : (
                      <>
                        {level === 'low' ? (
                          <span className="list-flag">Na lista</span>
                        ) : (
                          <button
                            type="button"
                            className={`chip small ${product.manualBuy ? 'active' : ''}`}
                            onClick={() => onToggleManualBuy(product.id, !product.manualBuy)}
                            aria-pressed={product.manualBuy}
                          >
                            <ShoppingBag size={14} />
                            {product.manualBuy ? 'Na lista' : 'Pôr na lista'}
                          </button>
                        )}
                        <div className="mini-stepper">
                          <button type="button" className="icon-btn filled" onClick={() => adjust(product, -unitMeta.step)} aria-label={`Usei ${product.name} (diminuir)`}>
                            <Minus size={18} />
                          </button>
                          <button type="button" className="icon-btn filled" onClick={() => adjust(product, unitMeta.step)} aria-label={`Aumentar ${product.name}`}>
                            <Plus size={18} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {!inventoryMode && (
        <button type="button" className="fab" onClick={onNewProduct}>
          <Plus size={22} strokeWidth={2.6} />
          Produto
        </button>
      )}
    </>
  );
}
