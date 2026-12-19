import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, History, Receipt, TrendingDown, TrendingUp } from 'lucide-react';
import { ProductIcon } from '../data/productIcons.jsx';
import { formatCurrency, formatDateTime, formatQty } from '../utils/format.js';

export default function HistoryTab({ receipts, products, stores, activeProfile }) {
  const [subTab, setSubTab] = useState('receipts'); // 'receipts' | 'prices'
  const [expandedReceiptId, setExpandedReceiptId] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState('');

  const storeMap = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s])), [stores]);

  const profileReceipts = useMemo(() => {
    return [...receipts]
      .filter((r) => !r.profileIds || r.profileIds.includes(activeProfile.id))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [receipts, activeProfile.id]);

  const productsWithPrices = useMemo(() => {
    return products.filter(
      (p) => p.profileId === activeProfile.id && Array.isArray(p.priceHistory) && p.priceHistory.length > 0
    );
  }, [products, activeProfile.id]);

  const activeProduct = useMemo(() => {
    if (!productsWithPrices.length) return null;
    return (
      productsWithPrices.find((p) => p.id === selectedProductId) || productsWithPrices[0]
    );
  }, [productsWithPrices, selectedProductId]);

  const lowestEntryId = useMemo(() => {
    if (!activeProduct?.priceHistory?.length) return null;
    let best = activeProduct.priceHistory[0];
    for (const h of activeProduct.priceHistory) {
      if (h.unitPrice < best.unitPrice) best = h;
    }
    return best.id;
  }, [activeProduct]);

  const storeRanking = useMemo(() => {
    if (!activeProduct?.priceHistory?.length) return [];
    const byStore = {};
    for (const entry of activeProduct.priceHistory) {
      const key = entry.storeId || '_other';
      byStore[key] = entry;
    }
    const list = Object.entries(byStore).map(([key, entry]) => ({
      storeId: key === '_other' ? null : key,
      unitPrice: entry.unitPrice,
      date: entry.date,
    }));
    list.sort((a, b) => a.unitPrice - b.unitPrice);
    return list;
  }, [activeProduct]);

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button
          type="button"
          className={`btn btn-sm ${subTab === 'receipts' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setSubTab('receipts')}
        >
          <Receipt size={16} />
          Recibos ({profileReceipts.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${subTab === 'prices' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setSubTab('prices')}
        >
          <TrendingDown size={16} />
          Preços ({productsWithPrices.length})
        </button>
      </div>

      {subTab === 'receipts' ? (
        profileReceipts.length === 0 ? (
          <div className="empty-state">
            <History size={36} color="var(--accent)" />
            <strong>Nenhuma compra finalizada ainda</strong>
            <p>
              Quando você finalizar uma compra na aba Compras, o recibo ficará salvo aqui com data, mercado e valores.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {profileReceipts.map((r) => {
              const isOpen = expandedReceiptId === r.id;
              const store = r.storeId ? storeMap[r.storeId] : null;
              return (
                <div key={r.id} className="card">
                  <button
                    type="button"
                    onClick={() => setExpandedReceiptId(isOpen ? null : r.id)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span>{formatDateTime(r.date)}</span>
                        {store && <span className="badge badge-store">{store.code} · {store.name}</span>}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                        {r.items.length} {r.items.length === 1 ? 'item' : 'itens'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <strong className="tabular" style={{ fontSize: '1rem' }}>
                        {formatCurrency(r.totalPaid)}
                      </strong>
                      {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    </div>
                  </button>

                  {isOpen && (
                    <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {r.items.map((item, idx) => {
                        const itemStore = item.storeId ? storeMap[item.storeId] : null;
                        return (
                          <div
                            key={`${item.productId}_${idx}`}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              gap: 8,
                              fontSize: '0.84rem',
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, overflowWrap: 'anywhere', display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                                <span>{item.name}</span>
                                {itemStore && <span className="badge badge-store">{itemStore.code}</span>}
                                {r.profileIds && r.profileIds.length > 1 && item.profileName && (
                                  <span className="badge badge-profile">{item.profileName}</span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                                +{formatQty(item.qtyAdded, item.unit)} ({formatCurrency(item.unitPrice)}/{item.unit})
                              </div>
                            </div>
                            <strong className="tabular" style={{ flexShrink: 0 }}>
                              {formatCurrency(item.totalPaid)}
                            </strong>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : productsWithPrices.length === 0 ? (
        <div className="empty-state">
          <TrendingUp size={36} color="var(--accent)" />
          <strong>Sem histórico de preços em {activeProfile.name}</strong>
          <p>
            Registre preços ao marcar itens no carrinho e finalize a compra para acompanhar a variação entre mercados.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="field">
            <label>Selecione o produto</label>
            <select
              className="select"
              value={activeProduct?.id || ''}
              onChange={(e) => setSelectedProductId(e.target.value)}
            >
              {productsWithPrices.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.unit})
                </option>
              ))}
            </select>
          </div>

          {activeProduct && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ProductIcon icon={activeProduct.icon} customImage={activeProduct.customImage} size={40} />
                <div>
                  <strong style={{ fontSize: '0.98rem' }}>{activeProduct.name}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Preço normalizado por {activeProduct.unit}
                  </div>
                </div>
              </div>

              {storeRanking.length > 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px', borderRadius: 10, background: 'var(--bg-app)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    Placar por Supermercado (último preço)
                  </span>
                  {storeRanking.map((row, idx) => {
                    const s = row.storeId ? storeMap[row.storeId] : null;
                    const maxPrice = storeRanking[storeRanking.length - 1].unitPrice || 1;
                    const pct = Math.max(18, Math.round((row.unitPrice / maxPrice) * 100));
                    return (
                      <div key={row.storeId || 'other'} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {s ? <span className="badge badge-store">{s.code}</span> : <span className="badge badge-profile">Outro</span>}
                            <span>{s ? s.name : 'Sem mercado'}</span>
                            {idx === 0 && <span className="badge badge-ok">Melhor</span>}
                          </span>
                          <strong className="tabular">{formatCurrency(row.unitPrice)}/{activeProduct.unit}</strong>
                        </div>
                        <div style={{ height: 5, borderRadius: 99, background: 'var(--border)', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: idx === 0 ? 'var(--success)' : 'var(--accent)' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[...activeProduct.priceHistory].reverse().map((entry) => {
                  const s = entry.storeId ? storeMap[entry.storeId] : null;
                  const isLowest = entry.id === lowestEntryId;
                  return (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: isLowest ? 'var(--success-soft)' : 'var(--bg-app)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span>{formatDateTime(entry.date)}</span>
                          {s && <span className="badge badge-store">{s.code} · {s.name}</span>}
                          {isLowest && <span className="badge badge-ok">Menor preço</span>}
                        </div>
                        {entry.packDesc && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {entry.packDesc}
                          </div>
                        )}
                      </div>
                      <strong className="tabular" style={{ flexShrink: 0 }}>
                        {formatCurrency(entry.unitPrice)}/{activeProduct.unit}
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
