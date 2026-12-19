import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Package,
  Plus,
  Search,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories.js';
import { ProductIcon } from '../data/productIcons.jsx';
import { computePurchaseEntry, getCompatibleUnits, roundQty } from '../data/units.js';
import { buildWhatsAppListText, formatCurrency, formatQty } from '../utils/format.js';
import { getProductPriceInfo } from '../utils/storage.js';

export default function ShoppingTab({
  products,
  profiles,
  activeProfileId,
  stores,
  activeStoreFilter,
  cartDraft,
  settings,
  onUpdateCartDraft,
  onFinalizePurchase,
  onToggleManualBuy,
  onGoToStock,
  onNotify,
}) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartCollapsed, setCartCollapsed] = useState(true);
  const [expandedEditIds, setExpandedEditIds] = useState({});
  const [expandedPackIds, setExpandedPackIds] = useState({});
  const [showAddExtra, setShowAddExtra] = useState(false);

  const storeMap = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s])), [stores]);
  const profileMap = useMemo(() => Object.fromEntries(profiles.map((p) => [p.id, p])), [profiles]);

  const scopedProducts = useMemo(() => {
    return products.filter((p) =>
      settings.unifiedShoppingList ? true : p.profileId === activeProfileId
    );
  }, [products, settings.unifiedShoppingList, activeProfileId]);

  const shoppingItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedProducts.filter((p) => {
      const needsBuy = p.currentQty < p.minQty || p.manualBuy;
      if (!needsBuy) return false;
      if (activeStoreFilter !== 'all' && p.preferredStoreId !== activeStoreFilter) {
        return false;
      }
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [scopedProducts, activeStoreFilter, search]);

  const extraCandidates = useMemo(() => {
    return scopedProducts.filter((p) => p.currentQty >= p.minQty && !p.manualBuy);
  }, [scopedProducts]);

  function getDraftFor(product) {
    const existing = cartDraft[product.id];
    const needed = Math.max(1, roundQty(product.minQty - product.currentQty));
    const defaultCount = product.currentQty < product.minQty ? needed : 1;
    return {
      checked: false,
      packCount: defaultCount,
      packSize: 1,
      packUnit: product.unit,
      pricePerPack: '',
      storeId:
        activeStoreFilter !== 'all'
          ? activeStoreFilter
          : product.preferredStoreId || '',
      ...existing,
    };
  }

  const pendingItems = useMemo(
    () => shoppingItems.filter((p) => !cartDraft[p.id]?.checked),
    [shoppingItems, cartDraft]
  );

  const checkedItems = useMemo(
    () => shoppingItems.filter((p) => Boolean(cartDraft[p.id]?.checked)),
    [shoppingItems, cartDraft]
  );

  const normalizeCat = (c) => (c === 'hortifruti' ? 'verduras' : c);

  const categoryTabs = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      ...cat,
      pendingCount: pendingItems.filter((i) => normalizeCat(i.category) === cat.id).length,
      totalCount: shoppingItems.filter((i) => normalizeCat(i.category) === cat.id).length,
    })).filter((c) => c.totalCount > 0);
  }, [pendingItems, shoppingItems]);

  const effectiveCategory =
    activeCategory === 'all' || categoryTabs.some((c) => c.id === activeCategory)
      ? activeCategory
      : 'all';

  const groupedPending = useMemo(() => {
    return CATEGORIES.filter((cat) => effectiveCategory === 'all' || cat.id === effectiveCategory)
      .map((cat) => ({
        ...cat,
        items: pendingItems.filter((i) => normalizeCat(i.category) === cat.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [pendingItems, effectiveCategory]);

  function handleToggleCheck(product, draft) {
    const nextChecked = !draft.checked;
    onUpdateCartDraft(product.id, { ...draft, checked: nextChecked });

    if (nextChecked && effectiveCategory !== 'all') {
      const remainingInCategory = pendingItems.filter(
        (i) => i.category === effectiveCategory && i.id !== product.id
      );
      if (remainingInCategory.length === 0) {
        const nextCat = categoryTabs.find(
          (c) =>
            c.id !== effectiveCategory &&
            pendingItems.some((i) => i.category === c.id && i.id !== product.id)
        );
        if (nextCat) {
          const currentCatName = CATEGORIES.find((c) => c.id === effectiveCategory)?.name || '';
          setActiveCategory(nextCat.id);
          onNotify(`${currentCatName} concluído! Próxima: ${nextCat.name}`);
        } else {
          setActiveCategory('all');
          onNotify('Todos os itens da lista foram marcados!');
        }
      }
    }
  }

  const listEstimate = useMemo(() => {
    let estimatedTotal = 0;
    let pricedItems = 0;
    shoppingItems.forEach((p) => {
      const needed = p.currentQty < p.minQty ? Math.max(0, p.minQty - p.currentQty) : 1;
      const info = getProductPriceInfo(p, settings.priceRefMode, activeStoreFilter !== 'all' ? activeStoreFilter : null);
      if (info.refPrice !== null) {
        estimatedTotal += info.refPrice * needed;
        pricedItems += 1;
      }
    });
    return { estimatedTotal, pricedItems };
  }, [shoppingItems, settings.priceRefMode, activeStoreFilter]);

  // Totais do carrinho + comparativo com última compra
  const cartSummary = useMemo(() => {
    let totalCurrent = 0;
    let totalLastRef = 0;
    let comparableCount = 0;

    checkedItems.forEach((product) => {
      const draft = getDraftFor(product);
      const calc = computePurchaseEntry({
        packCount: draft.packCount,
        packSize: draft.packSize,
        packUnit: draft.packUnit,
        pricePerPack: draft.pricePerPack,
        productUnit: product.unit,
      });

      totalCurrent += calc.totalPaid;

      const priceInfo = getProductPriceInfo(product, 'last', null);
      if (priceInfo.lastPrice !== null && calc.addedInProductUnit > 0) {
        totalLastRef += priceInfo.lastPrice * calc.addedInProductUnit;
        comparableCount += 1;
      }
    });

    const diff = totalCurrent - totalLastRef;
    const diffPct = totalLastRef > 0 ? (diff / totalLastRef) * 100 : 0;

    return {
      count: checkedItems.length,
      totalCurrent,
      totalLastRef,
      comparableCount,
      diff,
      diffPct,
    };
  }, [checkedItems, cartDraft, activeStoreFilter]);

  async function handleCopyWhatsApp() {
    const text = buildWhatsAppListText({
      items: pendingItems.length > 0 ? pendingItems : shoppingItems,
      storeMap,
      profileMap,
      unified: settings.unifiedShoppingList,
    });
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Lista copiada para colar no WhatsApp!');
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  }

  function renderCard(product) {
    const draft = getDraftFor(product);
    const needed = Math.max(0, roundQty(product.minQty - product.currentQty));
    const storeFilterForPrice = activeStoreFilter !== 'all' ? activeStoreFilter : null;
    const priceInfo = getProductPriceInfo(product, settings.priceRefMode, storeFilterForPrice);
    const refStore = priceInfo.refStoreId ? storeMap[priceInfo.refStoreId] : null;
    const compatibleUnits = getCompatibleUnits(product.unit);
    const canConvert = compatibleUnits.length > 1;
    const isEditingCard = Boolean(expandedEditIds[product.id]);
    const showPack = Boolean(expandedPackIds[product.id]) || draft.packUnit !== product.unit || Number(draft.packSize) !== 1;
    const hasTypedPrice = Number(draft.pricePerPack) > 0;

    const calc = computePurchaseEntry({
      packCount: draft.packCount,
      packSize: draft.packSize,
      packUnit: draft.packUnit,
      pricePerPack: draft.pricePerPack,
      productUnit: product.unit,
    });

    return (
      <div key={product.id} className={`item-card ${draft.checked ? 'checked' : ''}`}>
        <div className="item-card-main">
          <button
            type="button"
            className={`check-btn ${draft.checked ? 'checked' : ''}`}
            onClick={() => handleToggleCheck(product, draft)}
            aria-label={draft.checked ? 'Desmarcar item' : 'Marcar item no carrinho'}
          >
            {draft.checked && <Check size={18} strokeWidth={3} />}
          </button>

          <ProductIcon icon={product.icon} customImage={product.customImage} size={42} />

          <div className="item-info">
            <div className="item-name-row">
              <span className="item-name">{product.name}</span>
              <button
                type="button"
                className={`btn btn-sm ${hasTypedPrice || isEditingCard ? 'btn-primary' : 'btn-secondary'}`}
                style={{ minHeight: 30, padding: '2px 8px', fontSize: '0.75rem', flexShrink: 0 }}
                onClick={() =>
                  setExpandedEditIds((prev) => ({ ...prev, [product.id]: !isEditingCard }))
                }
              >
                {hasTypedPrice
                  ? formatCurrency(calc.totalPaid)
                  : isEditingCard
                    ? 'Fechar'
                    : 'Preço / Qtd'}
              </button>
            </div>

            <div className="item-meta-row">
              {needed > 0 ? (
                <span className="badge badge-low tabular">
                  Falta {formatQty(needed, product.unit)}
                </span>
              ) : (
                <span className="badge badge-warn">Extra</span>
              )}

              {settings.unifiedShoppingList && profileMap[product.profileId] && (
                <span className="badge badge-profile">{profileMap[product.profileId].name}</span>
              )}

              {priceInfo.refPrice !== null && (
                <span className="tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {settings.priceRefMode === 'lowest' ? 'Menor:' : 'Últ.:'}{' '}
                  <strong>
                    {formatCurrency(priceInfo.refPrice)}/{product.unit}
                  </strong>
                  {refStore && <span className="badge badge-store">{refStore.code}</span>}
                  {priceInfo.trend === 'down' && (
                    <span className="price-trend-down" title="Preço baixou">
                      <TrendingDown size={14} />
                    </span>
                  )}
                  {priceInfo.trend === 'up' && (
                    <span className="price-trend-up" title="Preço subiu">
                      <TrendingUp size={14} />
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Gaveta rápida sob demanda para registrar Qtd, Preço e Mercado */}
        {isEditingCard && (
          <>
            <div className="cart-entry-grid">
              <div className="field-mini">
                <label>Qtd ({showPack ? 'emb.' : product.unit})</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  inputMode="decimal"
                  className="input-mini tabular"
                  value={draft.packCount}
                  onChange={(e) =>
                    onUpdateCartDraft(product.id, { ...draft, packCount: e.target.value })
                  }
                />
              </div>

              <div className="field-mini">
                <label>Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  inputMode="decimal"
                  placeholder="0,00"
                  className="input-mini tabular"
                  value={draft.pricePerPack}
                  onChange={(e) =>
                    onUpdateCartDraft(product.id, { ...draft, pricePerPack: e.target.value })
                  }
                />
              </div>

              <div className="field-mini">
                <label>Mercado</label>
                <select
                  className="select-mini"
                  value={draft.storeId}
                  onChange={(e) =>
                    onUpdateCartDraft(product.id, { ...draft, storeId: e.target.value })
                  }
                >
                  <option value="">Outro</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} · {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-mini" style={{ justifyContent: 'flex-end' }}>
                <label>Subtotal</label>
                <div
                  className="tabular"
                  style={{
                    minHeight: 36,
                    display: 'flex',
                    alignItems: 'center',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                  }}
                >
                  {formatCurrency(calc.totalPaid)}
                </div>
              </div>
            </div>

            {canConvert && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '2px 6px', minHeight: 28, fontSize: '0.76rem' }}
                  onClick={() =>
                    setExpandedPackIds((prev) => ({ ...prev, [product.id]: !showPack }))
                  }
                >
                  <Package size={13} />
                  {showPack ? 'Ocultar embalagem' : 'Embalagem diferente (g/kg, ml/L)'}
                </button>

                {showPack && (
                  <span className="tabular" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                    Soma: <strong>{formatQty(calc.addedInProductUnit, product.unit)}</strong>
                    {calc.normalizedUnitPrice > 0 && (
                      <> · {formatCurrency(calc.normalizedUnitPrice)}/{product.unit}</>
                    )}
                  </span>
                )}
              </div>
            )}

            {canConvert && showPack && (
              <div className="cart-entry-grid" style={{ paddingTop: 4, borderTop: 'none' }}>
                <div className="field-mini">
                  <label>Tamanho da emb.</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    inputMode="decimal"
                    className="input-mini tabular"
                    value={draft.packSize}
                    onChange={(e) =>
                      onUpdateCartDraft(product.id, { ...draft, packSize: e.target.value })
                    }
                  />
                </div>
                <div className="field-mini">
                  <label>Unidade da emb.</label>
                  <select
                    className="select-mini"
                    value={draft.packUnit}
                    onChange={(e) =>
                      onUpdateCartDraft(product.id, { ...draft, packUnit: e.target.value })
                    }
                  >
                    {compatibleUnits.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.short}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="toolbar-row">
        <div className="search-box">
          <Search size={17} />
          <input
            type="search"
            className="search-input"
            placeholder="Buscar na lista de compras..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowAddExtra((v) => !v)}
          title="Adicionar item extra mesmo acima do mínimo"
        >
          <Plus size={16} />
          Extra
        </button>

        {shoppingItems.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCopyWhatsApp}
            title="Copiar lista para WhatsApp"
          >
            <Copy size={16} />
            WhatsApp
          </button>
        )}
      </div>

      {/* Mini-Resumo Inteligente */}
      {shoppingItems.length > 0 && (
        <div
          className="card"
          style={{
            padding: '10px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            background: 'var(--bg-surface)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
              Faltam {pendingItems.length} {pendingItems.length === 1 ? 'item' : 'itens'}
            </span>
            {checkedItems.length > 0 && (
              <span className="badge badge-ok">{checkedItems.length} no carrinho</span>
            )}
          </div>
          {listEstimate.pricedItems > 0 && (
            <span className="tabular" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Estimativa: <strong>{formatCurrency(listEstimate.estimatedTotal)}</strong>
            </span>
          )}
        </div>
      )}

      {/* Abas de Categorias / Corredores */}
      {categoryTabs.length > 1 && (
        <div className="scroll-tabs" role="tablist" aria-label="Filtrar por categoria">
          <button
            type="button"
            role="tab"
            aria-selected={effectiveCategory === 'all'}
            className={`category-chip ${effectiveCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            Todas ({pendingItems.length})
          </button>
          {categoryTabs.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={effectiveCategory === cat.id}
              className={`category-chip ${effectiveCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span className="category-dot" style={{ background: cat.color }} />
              {cat.name} ({cat.pendingCount})
            </button>
          ))}
        </div>
      )}

      {/* Painel rápido para adicionar item extra acima do mínimo */}
      {showAddExtra && (
        <div className="card">
          <div className="card-title-row" style={{ marginBottom: 8 }}>
            <strong style={{ fontSize: '0.88rem' }}>Adicionar item do estoque à compra</strong>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowAddExtra(false)}
            >
              Fechar
            </button>
          </div>
          {extraCandidates.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              Todos os seus itens cadastrados já estão na lista de compras ou não há itens extras no estoque.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {extraCandidates.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    onToggleManualBuy(item.id, true);
                    onNotify(`${item.name} adicionado à lista!`);
                  }}
                >
                  <Plus size={14} />
                  {item.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {shoppingItems.length === 0 ? (
        <div className="empty-state">
          <ShoppingCart size={36} color="var(--accent)" />
          <strong>Tudo em dia por aqui!</strong>
          <p>
            Nenhum produto está abaixo do estoque mínimo neste filtro. Cadastre itens ou ajuste seu estoque na aba Estoque.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoToStock}>
            Ir para Estoque
          </button>
        </div>
      ) : (
        <>
          {groupedPending.map((group) => (
            <section key={group.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="section-header">
                <span className="section-title">
                  <span className="category-dot" style={{ background: group.color }} />
                  {group.name}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {group.items.length}
                </span>
              </div>
              {group.items.map(renderCard)}
            </section>
          ))}

          {/* Seção recolhida: No carrinho */}
          {checkedItems.length > 0 && (
            <section style={{ marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'space-between' }}
                onClick={() => setCartCollapsed((v) => !v)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ShoppingCart size={16} />
                  No carrinho ({checkedItems.length})
                </span>
                {cartCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
              </button>

              {!cartCollapsed && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {checkedItems.map(renderCard)}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Barra flutuante de resumo do carrinho */}
      {checkedItems.length > 0 && (
        <div className="cart-summary-bar">
          <div className="cart-totals">
            <span className="cart-total-main tabular">
              Carrinho: {formatCurrency(cartSummary.totalCurrent)}
            </span>
            {cartSummary.comparableCount > 0 && (
              <span className="cart-total-compare tabular">
                Última compra: {formatCurrency(cartSummary.totalLastRef)}{' '}
                {cartSummary.diff !== 0 && (
                  <strong
                    style={{
                      color: cartSummary.diff > 0 ? 'var(--danger)' : 'var(--success)',
                    }}
                  >
                    ({cartSummary.diff > 0 ? '+' : ''}
                    {formatCurrency(cartSummary.diff)} · {cartSummary.diff > 0 ? '+' : ''}
                    {cartSummary.diffPct.toFixed(0)}%)
                  </strong>
                )}
              </span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onFinalizePurchase(checkedItems.map((p) => ({ product: p, draft: getDraftFor(p) })))}
          >
            Finalizar ({checkedItems.length})
          </button>
        </div>
      )}
    </>
  );
}
