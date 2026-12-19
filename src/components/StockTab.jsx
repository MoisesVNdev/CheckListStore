import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Edit3,
  Minus,
  PackageOpen,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories.js';
import { ProductIcon } from '../data/productIcons.jsx';
import { getUnitMeta, roundQty } from '../data/units.js';
import { formatCurrency, formatQty } from '../utils/format.js';
import { getProductPriceInfo } from '../utils/storage.js';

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
  const [quickInventory, setQuickInventory] = useState(false);

  const storeMap = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s])), [stores]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (p.profileId !== activeProfile.id) return false;
      if (activeStoreFilter !== 'all' && p.preferredStoreId !== activeStoreFilter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, activeProfile.id, activeStoreFilter, search]);

  const normalizeCat = (c) => (c === 'hortifruti' ? 'verduras' : c);

  const categoryTabs = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      ...cat,
      count: filteredProducts.filter((i) => normalizeCat(i.category) === cat.id).length,
    })).filter((c) => c.count > 0);
  }, [filteredProducts]);

  const effectiveCategory =
    activeCategory === 'all' || categoryTabs.some((c) => c.id === activeCategory)
      ? activeCategory
      : 'all';

  const grouped = useMemo(() => {
    return CATEGORIES.filter((cat) => effectiveCategory === 'all' || cat.id === effectiveCategory)
      .map((cat) => ({
        ...cat,
        items: filteredProducts.filter((i) => normalizeCat(i.category) === cat.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredProducts, effectiveCategory]);

  function adjustQty(product, delta) {
    const next = Math.max(0, roundQty((product.currentQty || 0) + delta));
    onUpdateQty(product.id, next);
  }

  return (
    <>
      <div className="toolbar-row">
        <div className="search-box">
          <Search size={17} />
          <input
            type="search"
            className="search-input"
            placeholder={`Buscar em ${activeProfile.name}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          type="button"
          className={`btn btn-sm ${quickInventory ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setQuickInventory((v) => !v)}
          title="Modo Inventário Rápido (dar baixa no dia a dia)"
        >
          <Zap size={16} />
          {quickInventory ? 'Conferindo' : 'Inventário'}
        </button>

        <button type="button" className="btn btn-primary btn-sm" onClick={onNewProduct}>
          <Plus size={16} />
          Novo
        </button>
      </div>

      {/* Abas de Categorias no Estoque */}
      {categoryTabs.length > 1 && (
        <div className="scroll-tabs" role="tablist" aria-label="Filtrar estoque por categoria">
          <button
            type="button"
            role="tab"
            aria-selected={effectiveCategory === 'all'}
            className={`category-chip ${effectiveCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            Todas ({filteredProducts.length})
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
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      )}

      {quickInventory && (
        <div
          className="card"
          style={{
            background: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            padding: '10px 12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: 'var(--accent-text)', fontWeight: 700 }}>
            <ClipboardCheck size={17} />
            Modo Inventário Rápido: dê baixa no estoque usando − / + ou digitando o que sobrou.
          </div>
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <div className="empty-state">
          <PackageOpen size={36} color="var(--accent)" />
          <strong>Estoque vazio em {activeProfile.name}</strong>
          <p>
            Adicione seu primeiro insumo manualmente ou importe uma lista sugerida (Cesta Básica ou Lanchonete) em 1 clique.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenPresets}>
              <Sparkles size={16} />
              Importar Lista Modelo
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onNewProduct}>
              <Plus size={16} />
              Cadastrar Produto
            </button>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'itens'} em {activeProfile.name}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenPresets}>
              <Sparkles size={14} />
              Importar lista modelo
            </button>
          </div>

          {grouped.map((group) => (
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

              {group.items.map((product) => {
                const unitMeta = getUnitMeta(product.unit);
                const missing = product.currentQty < product.minQty;
                const onLimit = !missing && product.currentQty === product.minQty;
                const store = product.preferredStoreId ? storeMap[product.preferredStoreId] : null;
                const priceInfo = getProductPriceInfo(product, settings.priceRefMode, null);

                return (
                  <div key={product.id} className="item-card">
                    <div className="item-card-main">
                      <ProductIcon icon={product.icon} customImage={product.customImage} size={40} />

                      <div className="item-info">
                        <div className="item-name-row">
                          <span className="item-name">{product.name}</span>
                          {!quickInventory && (
                            <button
                              type="button"
                              className="btn-icon"
                              style={{ minWidth: 32, minHeight: 32 }}
                              onClick={() => onEditProduct(product)}
                              aria-label={`Editar ${product.name}`}
                            >
                              <Edit3 size={15} />
                            </button>
                          )}
                        </div>

                        <div className="item-meta-row">
                          <span className={`badge tabular ${missing ? 'badge-low' : onLimit ? 'badge-warn' : 'badge-ok'}`}>
                            {formatQty(product.currentQty, product.unit)} / mín {formatQty(product.minQty, product.unit)}
                          </span>

                          {store && <span className="badge badge-store">{store.code}</span>}

                          {priceInfo.refPrice !== null && (
                            <span className="tabular" style={{ fontSize: '0.78rem' }}>
                              {formatCurrency(priceInfo.refPrice)}/{product.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {quickInventory ? (
                      <div className="stepper-row">
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Atual ({product.unit})
                        </span>
                        <div className="stepper-group">
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => adjustQty(product, -unitMeta.step)}
                            aria-label="Diminuir"
                          >
                            <Minus size={16} />
                          </button>
                          <input
                            type="number"
                            step="any"
                            min="0"
                            inputMode="decimal"
                            className="qty-inline-input tabular"
                            value={product.currentQty}
                            onChange={(e) =>
                              onUpdateQty(product.id, Math.max(0, parseFloat(e.target.value) || 0))
                            }
                          />
                          <button
                            type="button"
                            className="btn-icon"
                            onClick={() => adjustQty(product, unitMeta.step)}
                            aria-label="Aumentar"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="stepper-row">
                        <div className="stepper-group">
                          <button
                            type="button"
                            className="btn-icon"
                            style={{ minWidth: 34, minHeight: 34 }}
                            onClick={() => adjustQty(product, -unitMeta.step)}
                            title="Dar baixa rápida"
                          >
                            <Minus size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon"
                            style={{ minWidth: 34, minHeight: 34 }}
                            onClick={() => adjustQty(product, unitMeta.step)}
                            title="Adicionar rápido"
                          >
                            <Plus size={15} />
                          </button>
                        </div>

                        {!missing && (
                          <button
                            type="button"
                            className={`btn btn-sm ${product.manualBuy ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => onToggleManualBuy(product.id, !product.manualBuy)}
                          >
                            <ShoppingBag size={14} />
                            {product.manualBuy ? 'Na lista' : '+ Lista'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          ))}
        </>
      )}
    </>
  );
}
