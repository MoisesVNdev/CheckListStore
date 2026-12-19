import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ListPlus,
  Search,
  Share2,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories.js';
import { ProductIcon } from '../data/productIcons.jsx';
import { computePurchaseEntry, roundQty } from '../data/units.js';
import { buildWhatsAppListText, formatCurrency, formatQty, parseDecimal } from '../utils/format.js';
import { getProductPriceInfo } from '../utils/storage.js';
import ChipSelect from './ui/ChipSelect.jsx';
import ExtraSheet from './ExtraSheet.jsx';
import PurchaseSheet from './PurchaseSheet.jsx';

const normalizeCat = (c) => (c === 'hortifruti' ? 'verduras' : c);

export default function ShoppingTab({
  products,
  profiles,
  activeProfileId,
  stores,
  activeStoreFilter,
  cartDraft,
  settings,
  onUpdateCartDraft,
  onUpdateCartDrafts,
  onFinalizePurchase,
  onToggleManualBuy,
  onGoToStock,
  onNotify,
}) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showExtra, setShowExtra] = useState(false);

  const storeMap = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s])), [stores]);
  const profileMap = useMemo(() => Object.fromEntries(profiles.map((p) => [p.id, p])), [profiles]);
  const storeFilterForPrice = activeStoreFilter !== 'all' ? activeStoreFilter : null;

  const scopedProducts = useMemo(
    () => products.filter((p) => (settings.unifiedShoppingList ? true : p.profileId === activeProfileId)),
    [products, settings.unifiedShoppingList, activeProfileId]
  );

  const shoppingItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedProducts.filter((p) => {
      if (!(p.currentQty < p.minQty || p.manualBuy)) return false;
      if (activeStoreFilter !== 'all' && p.preferredStoreId !== activeStoreFilter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [scopedProducts, activeStoreFilter, search]);

  const extraCandidates = useMemo(
    () => scopedProducts.filter((p) => p.currentQty >= p.minQty && !p.manualBuy),
    [scopedProducts]
  );

  function getDraftFor(product) {
    const existing = cartDraft[product.id];
    const needed = Math.max(1, roundQty(product.minQty - product.currentQty));
    return {
      checked: false,
      packCount: product.currentQty < product.minQty ? needed : 1,
      packSize: 1,
      packUnit: product.unit,
      pricePerPack: '',
      storeId: storeFilterForPrice || product.preferredStoreId || '',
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

  const categoryTabs = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        ...cat,
        pendingCount: pendingItems.filter((i) => normalizeCat(i.category) === cat.id).length,
      })).filter((c) => c.pendingCount > 0),
    [pendingItems]
  );

  const effectiveCategory =
    activeCategory === 'all' || categoryTabs.some((c) => c.id === activeCategory) ? activeCategory : 'all';

  const groupedPending = useMemo(
    () =>
      CATEGORIES.filter((cat) => effectiveCategory === 'all' || cat.id === effectiveCategory)
        .map((cat) => ({ ...cat, items: pendingItems.filter((i) => normalizeCat(i.category) === cat.id) }))
        .filter((g) => g.items.length > 0),
    [pendingItems, effectiveCategory]
  );

  // 'confirm': o quadradinho só marca o item; ele vai para o carrinho ao tocar em "Confirmar".
  // 'direct': o quadradinho já põe no carrinho.
  const confirmMode = settings.cartCheckMode !== 'direct';
  const pickedItems = useMemo(
    () => pendingItems.filter((p) => Boolean(cartDraft[p.id]?.picked)),
    [pendingItems, cartDraft]
  );

  /**
   * Ao terminar um "corredor" filtrado, avança para o próximo com pendências.
   * Retorna a mensagem a mostrar (ou null).
   */
  function advanceCategoryAfter(movedIds) {
    if (effectiveCategory === 'all') return null;
    const remaining = pendingItems.filter(
      (i) => normalizeCat(i.category) === effectiveCategory && !movedIds.has(i.id)
    );
    if (remaining.length > 0) return null;
    const nextCat = categoryTabs.find((c) => c.id !== effectiveCategory);
    const currentName = CATEGORIES.find((c) => c.id === effectiveCategory)?.name || '';
    if (nextCat) {
      setActiveCategory(nextCat.id);
      return `${currentName} concluído! Próximo: ${nextCat.name}`;
    }
    setActiveCategory('all');
    return 'Lista completa! Tudo no carrinho.';
  }

  function setChecked(product, draft, nextChecked) {
    onUpdateCartDraft(product.id, { ...draft, checked: nextChecked, picked: false });
    if (navigator.vibrate && nextChecked) navigator.vibrate(12);
    if (nextChecked) {
      const msg = advanceCategoryAfter(new Set([product.id]));
      if (msg) onNotify(msg);
    }
  }

  function handleCheckTap(product, draft) {
    if (draft.checked) {
      setChecked(product, draft, false);
      return;
    }
    if (confirmMode) {
      onUpdateCartDraft(product.id, { ...draft, picked: !draft.picked });
      if (navigator.vibrate && !draft.picked) navigator.vibrate(8);
      return;
    }
    setChecked(product, draft, true);
  }

  function confirmPicked() {
    if (!pickedItems.length) return;
    const updates = {};
    pickedItems.forEach((p) => {
      updates[p.id] = { ...getDraftFor(p), checked: true, picked: false };
    });
    onUpdateCartDrafts(updates);
    if (navigator.vibrate) navigator.vibrate(20);
    const n = pickedItems.length;
    const msg = advanceCategoryAfter(new Set(Object.keys(updates)));
    onNotify(msg || `${n} ${n === 1 ? 'item foi' : 'itens foram'} para o carrinho.`);
  }

  function clearPicked() {
    const updates = {};
    pickedItems.forEach((p) => {
      updates[p.id] = { ...getDraftFor(p), picked: false };
    });
    onUpdateCartDrafts(updates);
  }

  const listEstimate = useMemo(() => {
    let total = 0;
    let priced = 0;
    shoppingItems.forEach((p) => {
      const needed = p.currentQty < p.minQty ? Math.max(0, p.minQty - p.currentQty) : 1;
      const info = getProductPriceInfo(p, settings.priceRefMode, storeFilterForPrice);
      if (info.refPrice !== null) {
        total += info.refPrice * needed;
        priced += 1;
      }
    });
    return { total, priced };
  }, [shoppingItems, settings.priceRefMode, storeFilterForPrice]);

  const cartSummary = useMemo(() => {
    let totalCurrent = 0;
    let totalLastRef = 0;
    let comparable = 0;
    checkedItems.forEach((product) => {
      const draft = getDraftFor(product);
      const calc = computePurchaseEntry({ ...draft, productUnit: product.unit });
      totalCurrent += calc.totalPaid;
      const info = getProductPriceInfo(product, 'last', null);
      if (info.lastPrice !== null && calc.addedInProductUnit > 0 && calc.totalPaid > 0) {
        totalLastRef += info.lastPrice * calc.addedInProductUnit;
        comparable += 1;
      }
    });
    const diff = comparable ? totalCurrent - totalLastRef : 0;
    return { totalCurrent, totalLastRef, comparable, diff, diffPct: totalLastRef > 0 ? (diff / totalLastRef) * 100 : 0 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkedItems, cartDraft, activeStoreFilter]);

  async function handleShare() {
    const text = buildWhatsAppListText({
      items: pendingItems.length > 0 ? pendingItems : shoppingItems,
      storeMap,
      profileMap,
      unified: settings.unifiedShoppingList,
    });
    if (!text) return;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      onNotify('Lista copiada! É só colar no WhatsApp.');
    } catch (err) {
      if (err?.name !== 'AbortError') onNotify('Não foi possível compartilhar a lista.');
    }
  }

  const totalCount = pendingItems.length + checkedItems.length;
  const progress = totalCount > 0 ? (checkedItems.length / totalCount) * 100 : 0;
  const editingProduct = editingId ? shoppingItems.find((p) => p.id === editingId) : null;

  function renderCard(product) {
    const draft = getDraftFor(product);
    const needed = Math.max(0, roundQty(product.minQty - product.currentQty));
    const info = getProductPriceInfo(product, settings.priceRefMode, storeFilterForPrice);
    const refStore = info.refStoreId ? storeMap[info.refStoreId] : null;
    const typedPrice = parseDecimal(draft.pricePerPack) > 0;
    const calc = typedPrice ? computePurchaseEntry({ ...draft, productUnit: product.unit }) : null;

    return (
      <li
        key={product.id}
        className={`shop-card ${draft.checked ? 'checked' : ''} ${!draft.checked && draft.picked ? 'picked' : ''}`}
      >
        <button
          type="button"
          className="check-hit"
          onClick={() => handleCheckTap(product, draft)}
          aria-pressed={Boolean(draft.checked || draft.picked)}
          aria-label={
            draft.checked
              ? `Tirar ${product.name} do carrinho`
              : confirmMode
                ? draft.picked
                  ? `Desmarcar ${product.name}`
                  : `Marcar ${product.name}`
                : `Colocar ${product.name} no carrinho`
          }
        >
          <span className="check-box">
            {(draft.checked || draft.picked) && <Check size={18} strokeWidth={3.2} />}
          </span>
        </button>

        <button
          type="button"
          className="shop-card-body"
          onClick={() => setEditingId(product.id)}
          aria-label={`${product.name}: registrar preço e quantidade`}
        >
          <ProductIcon icon={product.icon} customImage={product.customImage} size={44} />
          <span className="shop-card-text">
            <span className="shop-card-name">{product.name}</span>
            <span className="shop-card-meta tabular">
              <span className={needed > 0 ? 'need' : 'need extra'}>
                {needed > 0 ? `Falta ${formatQty(needed, product.unit)}` : 'Extra'}
              </span>
              {settings.unifiedShoppingList && profileMap[product.profileId] && (
                <span className="tag">{profileMap[product.profileId].name}</span>
              )}
              {info.refPrice !== null && (
                <span className="ref-price">
                  {formatCurrency(info.refPrice)}/{product.unit}
                  {info.trend === 'down' && <TrendingDown size={14} className="trend down" aria-label="baixou" />}
                  {info.trend === 'up' && <TrendingUp size={14} className="trend up" aria-label="subiu" />}
                  {refStore && <span className="store-mini">{refStore.name}</span>}
                </span>
              )}
            </span>
          </span>
          {calc ? (
            <span className="shop-card-total tabular">{formatCurrency(calc.totalPaid)}</span>
          ) : (
            <ChevronRight size={18} className="shop-card-chevron" />
          )}
        </button>
      </li>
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
            placeholder="Buscar na lista…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="icon-btn filled" onClick={() => setShowExtra(true)} aria-label="Adicionar item extra à lista">
          <ListPlus size={20} />
        </button>
        <button
          type="button"
          className="icon-btn filled"
          onClick={handleShare}
          disabled={shoppingItems.length === 0}
          aria-label="Compartilhar lista no WhatsApp"
        >
          <Share2 size={20} />
        </button>
      </div>

      {totalCount > 0 && (
        <section className="progress-card" aria-label="Progresso da compra">
          <div className="progress-card-row">
            <span className="progress-card-title">
              {checkedItems.length > 0 ? (
                <>
                  <strong>{checkedItems.length}</strong> de {totalCount} no carrinho
                </>
              ) : (
                <>
                  Faltam <strong>{pendingItems.length}</strong> {pendingItems.length === 1 ? 'item' : 'itens'}
                </>
              )}
            </span>
            {listEstimate.priced > 0 && (
              <span className="progress-card-estimate tabular">
                ≈ {formatCurrency(listEstimate.total)}
              </span>
            )}
          </div>
          <div className="progress-bar" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress}%` }} />
          </div>
        </section>
      )}

      {categoryTabs.length > 1 && (
        <ChipSelect
          wrap={false}
          label="Filtrar por categoria"
          value={effectiveCategory}
          onChange={setActiveCategory}
          options={[
            { value: 'all', label: `Tudo · ${pendingItems.length}` },
            ...categoryTabs.map((c) => ({ value: c.id, label: `${c.name} · ${c.pendingCount}`, dot: c.color })),
          ]}
        />
      )}

      {shoppingItems.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">
            <ShoppingCart size={28} />
          </span>
          <strong>Nada faltando por aqui</strong>
          <p>
            {search
              ? 'Nenhum item da lista combina com a busca.'
              : 'Quando um produto ficar abaixo do mínimo, ele aparece nesta lista.'}
          </p>
          {!search && (
            <div className="empty-actions">
              <button type="button" className="btn btn-primary" onClick={onGoToStock}>
                Ver estoque
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowExtra(true)}>
                <ListPlus size={18} />
                Adicionar item
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {groupedPending.map((group) => (
            <section key={group.id} className="list-section">
              <h3 className="section-title">
                <span className="category-dot" style={{ background: group.color }} />
                {group.name}
                <span className="section-count">{group.items.length}</span>
              </h3>
              <ul className="card-list">{group.items.map(renderCard)}</ul>
            </section>
          ))}

          {pendingItems.length === 0 && checkedItems.length > 0 && (
            <div className="done-banner">
              <Check size={20} strokeWidth={3} />
              Tudo no carrinho! Confira o total e finalize.
            </div>
          )}

          {checkedItems.length > 0 && (
            <section className="list-section">
              <button
                type="button"
                className="disclosure"
                onClick={() => setCartOpen((v) => !v)}
                aria-expanded={cartOpen}
              >
                <ShoppingCart size={18} />
                <span>No carrinho</span>
                <span className="section-count">{checkedItems.length}</span>
                {cartOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </button>
              {cartOpen && <ul className="card-list">{checkedItems.map(renderCard)}</ul>}
            </section>
          )}
        </>
      )}

      {pickedItems.length > 0 && (
        <div className="cart-bar pick-bar" role="region" aria-label="Itens marcados">
          <button type="button" className="pick-bar-clear" onClick={clearPicked} aria-label="Desmarcar todos">
            <X size={20} />
          </button>
          <div className="cart-bar-totals">
            <span className="cart-bar-label">Confira e confirme</span>
            <strong className="pick-bar-count tabular">
              {pickedItems.length} {pickedItems.length === 1 ? 'marcado' : 'marcados'}
            </strong>
          </div>
          <button type="button" className="btn btn-success btn-lg" onClick={confirmPicked}>
            <ShoppingCart size={18} />
            Confirmar
          </button>
        </div>
      )}

      {checkedItems.length > 0 && pickedItems.length === 0 && (
        <div className="cart-bar">
          <div className="cart-bar-totals">
            <span className="cart-bar-label">
              Carrinho · {checkedItems.length} {checkedItems.length === 1 ? 'item' : 'itens'}
            </span>
            <strong className="cart-bar-total tabular">{formatCurrency(cartSummary.totalCurrent)}</strong>
            {cartSummary.comparable > 0 && Math.abs(cartSummary.diff) >= 0.01 && (
              <span className={`cart-bar-compare tabular ${cartSummary.diff > 0 ? 'up' : 'down'}`}>
                {cartSummary.diff > 0 ? '+' : '−'}
                {formatCurrency(Math.abs(cartSummary.diff))} ({cartSummary.diff > 0 ? '+' : '−'}
                {Math.abs(cartSummary.diffPct).toFixed(0)}%) vs última
              </span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => onFinalizePurchase(checkedItems.map((p) => ({ product: p, draft: getDraftFor(p) })))}
          >
            Finalizar
          </button>
        </div>
      )}

      {editingProduct && (
        <PurchaseSheet
          product={editingProduct}
          draft={getDraftFor(editingProduct)}
          priceInfo={getProductPriceInfo(editingProduct, settings.priceRefMode, storeFilterForPrice)}
          stores={stores}
          onClose={() => setEditingId(null)}
          onSave={(nextDraft) => {
            const wasChecked = Boolean(cartDraft[editingProduct.id]?.checked);
            if (nextDraft.checked && !wasChecked) {
              setChecked(editingProduct, nextDraft, true);
            } else {
              onUpdateCartDraft(editingProduct.id, nextDraft);
            }
            setEditingId(null);
          }}
        />
      )}

      {showExtra && (
        <ExtraSheet
          candidates={extraCandidates}
          onClose={() => setShowExtra(false)}
          onAdd={(item) => {
            onToggleManualBuy(item.id, true);
            onNotify(`${item.name} entrou na lista.`);
          }}
        />
      )}
    </>
  );
}
