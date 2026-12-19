import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckSquare,
  ClipboardCheck,
  Minus,
  PackageOpen,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories.js';
import { ProductIcon } from '../data/productIcons.jsx';
import { getUnitMeta, roundQty } from '../data/units.js';
import { formatCurrency, formatQty, parseDecimal, toInputDecimal } from '../utils/format.js';
import { getProductPriceInfo } from '../utils/storage.js';
import BottomSheet from './ui/BottomSheet.jsx';
import ChipSelect from './ui/ChipSelect.jsx';

const LONG_PRESS_MS = 450;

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
  onDeleteProducts,
  onOpenPresets,
}) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [inventoryMode, setInventoryMode] = useState(false);
  // Seleção múltipla: segurar um card (ou tocar em "Selecionar") liga o modo.
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [fabCompact, setFabCompact] = useState(false);
  const press = useRef({ timer: null, x: 0, y: 0, fired: false });

  // O botão flutuante encolhe ao rolar para não cobrir os botões − e + dos cards.
  useEffect(() => {
    const onScroll = () => setFabCompact(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const visibleIds = grouped.flatMap((g) => g.items.map((i) => i.id));
  const selectedProducts = profileProducts.filter((p) => selectedIds.has(p.id));
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  function startSelection(productId) {
    setInventoryMode(false);
    setSelectMode(true);
    setSelectedIds(new Set(productId ? [productId] : []));
  }

  function exitSelection() {
    setSelectMode(false);
    setSelectedIds(new Set());
    setConfirmDelete(false);
  }

  function toggleSelected(productId) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  }

  function cancelPress() {
    clearTimeout(press.current.timer);
    press.current.timer = null;
  }

  function handlePointerDown(e, product) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cancelPress();
    press.current.fired = false;
    press.current.x = e.clientX;
    press.current.y = e.clientY;
    press.current.timer = setTimeout(() => {
      press.current.timer = null;
      press.current.fired = true;
      if (navigator.vibrate) navigator.vibrate(25);
      if (selectMode) toggleSelected(product.id);
      else startSelection(product.id);
    }, LONG_PRESS_MS);
  }

  function handlePointerMove(e) {
    if (!press.current.timer) return;
    if (Math.abs(e.clientX - press.current.x) > 10 || Math.abs(e.clientY - press.current.y) > 10) cancelPress();
  }

  function handleCardClick(product) {
    if (press.current.fired) {
      press.current.fired = false; // o toque longo já tratou este clique
      return;
    }
    if (selectMode) toggleSelected(product.id);
    else onEditProduct(product);
  }

  function handleBulkDelete() {
    onDeleteProducts(selectedProducts.map((p) => p.id));
    exitSelection();
  }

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
      </div>

      <div className="action-row">
        <button
          type="button"
          className={`action-btn ${inventoryMode ? 'pressed' : ''}`}
          onClick={() => {
            exitSelection();
            setInventoryMode((v) => !v);
          }}
          aria-pressed={inventoryMode}
        >
          <ClipboardCheck size={18} />
          Conferir
        </button>
        <button type="button" className="action-btn" onClick={onOpenPresets}>
          <Sparkles size={18} />
          Listas prontas
        </button>
        <button
          type="button"
          className={`action-btn ${selectMode ? 'pressed' : ''}`}
          onClick={() => (selectMode ? exitSelection() : startSelection(null))}
          aria-pressed={selectMode}
        >
          <CheckSquare size={18} />
          Selecionar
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
      ) : selectMode ? (
        <div className="stock-summary">
          <span>Toque nos produtos para selecionar</span>
          <button type="button" className="text-btn" onClick={toggleAllVisible}>
            {allVisibleSelected ? 'Limpar' : 'Selecionar todos'}
          </button>
        </div>
      ) : (
        <div className="stock-summary">
          <span>
            <strong>{filtered.length}</strong> {filtered.length === 1 ? 'produto' : 'produtos'}
            {' · '}
            <span className={lowCount ? 'low' : 'ok'}>
              {lowCount ? `${lowCount} abaixo do mínimo` : 'tudo ok'}
            </span>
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
              const isSelected = selectedIds.has(product.id);

              return (
                <li
                  key={product.id}
                  className={`stock-card level-${level} ${selectMode ? 'selecting' : ''} ${isSelected ? 'selected' : ''}`}
                >
                  <button
                    type="button"
                    className="stock-card-body"
                    onClick={() => handleCardClick(product)}
                    onPointerDown={(e) => handlePointerDown(e, product)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={cancelPress}
                    onPointerLeave={cancelPress}
                    onPointerCancel={cancelPress}
                    onContextMenu={(e) => e.preventDefault()}
                    aria-pressed={selectMode ? isSelected : undefined}
                    aria-label={selectMode ? `Selecionar ${product.name}` : `Editar ${product.name}`}
                  >
                    <span className="stock-card-icon">
                      <ProductIcon icon={product.icon} customImage={product.customImage} size={44} />
                      {selectMode && (
                        <span className="select-mark" aria-hidden="true">
                          {isSelected && <Check size={14} strokeWidth={3.4} />}
                        </span>
                      )}
                    </span>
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
                        {store && <span className="store-mini">{store.name}</span>}
                      </span>
                      <span className="level-bar" aria-hidden="true">
                        <span style={{ width: `${fill}%` }} />
                      </span>
                    </span>
                  </button>

                  <div className="stock-card-actions" inert={selectMode ? true : undefined}>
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
                          <span className="list-flag">
                            <ShoppingBag size={14} />
                            Na lista
                          </span>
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
                          <button type="button" className="icon-btn filled" onClick={() => adjust(product, -unitMeta.step)} aria-label={`Usei ${product.name} (diminuir)`} title="Usei um pouco">
                            <Minus size={18} />
                          </button>
                          <button type="button" className="icon-btn filled" onClick={() => adjust(product, unitMeta.step)} aria-label={`Comprei mais ${product.name} (aumentar)`} title="Comprei mais">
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

      {!inventoryMode && !selectMode && (
        <button
          type="button"
          className={`fab ${fabCompact ? 'compact' : ''}`}
          onClick={onNewProduct}
          aria-label="Novo produto"
        >
          <Plus size={22} strokeWidth={2.6} />
          <span className="fab-label">Produto</span>
        </button>
      )}

      {selectMode && (
        <div className="cart-bar pick-bar" role="region" aria-label="Produtos selecionados">
          <button type="button" className="pick-bar-clear" onClick={exitSelection} aria-label="Sair da seleção">
            <X size={20} />
          </button>
          <div className="cart-bar-totals">
            <strong className="pick-bar-count tabular">
              {selectedProducts.length} {selectedProducts.length === 1 ? 'selecionado' : 'selecionados'}
            </strong>
          </div>
          <button
            type="button"
            className="btn btn-danger-solid btn-lg"
            onClick={() => setConfirmDelete(true)}
            disabled={selectedProducts.length === 0}
          >
            <Trash2 size={18} />
            Excluir
          </button>
        </div>
      )}

      {confirmDelete && selectedProducts.length > 0 && (
        <BottomSheet
          title={
            selectedProducts.length === 1
              ? 'Excluir 1 produto?'
              : `Excluir ${selectedProducts.length} produtos?`
          }
          subtitle="O histórico de preços deles também será apagado. Não dá para desfazer."
          icon={<Trash2 size={20} />}
          onClose={() => setConfirmDelete(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => setConfirmDelete(false)}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger-solid btn-lg" onClick={handleBulkDelete}>
                <Trash2 size={18} />
                Excluir
              </button>
            </>
          }
        >
          <ul className="delete-list">
            {selectedProducts.slice(0, 8).map((p) => (
              <li key={p.id}>
                <ProductIcon icon={p.icon} customImage={p.customImage} size={28} />
                <span>{p.name}</span>
              </li>
            ))}
            {selectedProducts.length > 8 && (
              <li className="delete-list-more">e mais {selectedProducts.length - 8}</li>
            )}
          </ul>
        </BottomSheet>
      )}
    </>
  );
}
