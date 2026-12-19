import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, LineChart, Receipt, Search, TrendingDown, TrendingUp, Trophy } from 'lucide-react';
import { ProductIcon } from '../data/productIcons.jsx';
import { formatCurrency, formatDateShort, formatDateTime, formatQty } from '../utils/format.js';
import { getProductPriceInfo } from '../utils/storage.js';
import BottomSheet from './ui/BottomSheet.jsx';
import Segmented from './ui/Segmented.jsx';

const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

function monthKey(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function PriceSheet({ product, storeMap, onClose }) {
  const history = product.priceHistory || [];
  const lowest = history.reduce((best, h) => (!best || h.unitPrice < best.unitPrice ? h : best), null);

  const ranking = useMemo(() => {
    const byStore = {};
    for (const entry of history) byStore[entry.storeId || '_other'] = entry;
    return Object.entries(byStore)
      .map(([key, entry]) => ({ storeId: key === '_other' ? null : key, unitPrice: entry.unitPrice, date: entry.date }))
      .sort((a, b) => a.unitPrice - b.unitPrice);
  }, [history]);

  const maxPrice = ranking.length ? ranking[ranking.length - 1].unitPrice : 1;

  return (
    <BottomSheet
      title={product.name}
      subtitle={`Preço por ${product.unit} · ${history.length} ${history.length === 1 ? 'registro' : 'registros'}`}
      icon={<ProductIcon icon={product.icon} customImage={product.customImage} size={40} />}
      onClose={onClose}
      size="tall"
    >
      {ranking.length > 1 && (
        <div className="ranking">
          <span className="field-label">Onde está mais barato (último preço)</span>
          {ranking.map((row, idx) => {
            const s = row.storeId ? storeMap[row.storeId] : null;
            return (
              <div key={row.storeId || 'other'} className={`ranking-row ${idx === 0 ? 'best' : ''}`}>
                <div className="ranking-head">
                  <span className="store-code">{s ? s.code : '—'}</span>
                  <span className="ranking-name">{s ? s.name : 'Sem mercado'}</span>
                  {idx === 0 && <Trophy size={16} className="ranking-trophy" aria-label="Mais barato" />}
                  <strong className="tabular">{formatCurrency(row.unitPrice)}</strong>
                </div>
                <div className="ranking-bar">
                  <span style={{ width: `${Math.max(12, (row.unitPrice / maxPrice) * 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div>
        <span className="field-label">Linha do tempo</span>
        <ul className="timeline">
          {[...history].reverse().map((entry) => {
            const s = entry.storeId ? storeMap[entry.storeId] : null;
            const isLowest = lowest && entry.id === lowest.id;
            return (
              <li key={entry.id} className={isLowest ? 'lowest' : ''}>
                <div>
                  <span className="timeline-date">{formatDateTime(entry.date)}</span>
                  <span className="timeline-meta">
                    {s && <span className="store-mini">{s.name}</span>}
                    {entry.packDesc && <span>{entry.packDesc}</span>}
                    {isLowest && <span className="badge badge-ok">Menor preço</span>}
                  </span>
                </div>
                <strong className="tabular">{formatCurrency(entry.unitPrice)}</strong>
              </li>
            );
          })}
        </ul>
      </div>
    </BottomSheet>
  );
}

export default function HistoryTab({ receipts, products, stores, activeProfile, settings }) {
  const [view, setView] = useState('receipts');
  const [openReceiptId, setOpenReceiptId] = useState(null);
  const [priceProductId, setPriceProductId] = useState(null);
  const [query, setQuery] = useState('');

  const storeMap = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s])), [stores]);

  const profileReceipts = useMemo(
    () =>
      [...receipts]
        .filter((r) => !r.profileIds || r.profileIds.includes(activeProfile.id))
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [receipts, activeProfile.id]
  );

  const months = useMemo(() => {
    const map = new Map();
    for (const r of profileReceipts) {
      const key = monthKey(r.date);
      if (!map.has(key)) map.set(key, { key, label: capitalize(monthFormatter.format(new Date(r.date))), total: 0, items: [] });
      const m = map.get(key);
      m.total += r.totalPaid || 0;
      m.items.push(r);
    }
    return [...map.values()];
  }, [profileReceipts]);

  const maxMonthTotal = Math.max(1, ...months.map((m) => m.total));

  const productsWithPrices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.profileId === activeProfile.id && p.priceHistory?.length > 0)
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [products, activeProfile.id, query]);

  const priceProduct = priceProductId ? products.find((p) => p.id === priceProductId) : null;

  return (
    <>
      <Segmented
        label="Histórico"
        value={view}
        onChange={setView}
        options={[
          { value: 'receipts', label: `Compras · ${profileReceipts.length}`, icon: <Receipt size={16} /> },
          { value: 'prices', label: 'Preços', icon: <LineChart size={16} /> },
        ]}
      />

      {view === 'receipts' &&
        (profileReceipts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Receipt size={28} />
            </span>
            <strong>Nenhuma compra ainda</strong>
            <p>Ao finalizar uma compra, o recibo aparece aqui com data, mercado e valores.</p>
          </div>
        ) : (
          <>
            {months.length > 1 && (
              <div className="month-chart-wrap">
              <div className="month-chart" aria-label="Gastos por mês">
                {[...months].reverse().slice(-6).map((m) => (
                  <div key={m.key} className="month-bar">
                    <span className="month-bar-value tabular">{formatCurrency(m.total).replace(/,\d+$/, '')}</span>
                    <span className="month-bar-fill" style={{ height: `${Math.max(6, (m.total / maxMonthTotal) * 100)}%` }} />
                    <span className="month-bar-label">{m.label.slice(0, 3)}</span>
                  </div>
                ))}
              </div>
              <p className="chart-note">Barra escura: mês mais recente</p>
              </div>
            )}

            {months.map((m) => (
              <section key={m.key} className="list-section">
                <h3 className="section-title plain">
                  {m.label}
                  <span className="section-count tabular">{formatCurrency(m.total)}</span>
                </h3>
                <ul className="card-list">
                  {m.items.map((r) => {
                    const isOpen = openReceiptId === r.id;
                    const store = r.storeId ? storeMap[r.storeId] : null;
                    return (
                      <li key={r.id} className="receipt-card">
                        <button
                          type="button"
                          className="receipt-head"
                          onClick={() => setOpenReceiptId(isOpen ? null : r.id)}
                          aria-expanded={isOpen}
                        >
                          <span className="receipt-day">
                            <strong>{new Date(r.date).getDate()}</strong>
                            <small>{formatDateShort(r.date).slice(3, 5)}</small>
                          </span>
                          <span className="row-text">
                            <span className="row-title">{store ? store.name : 'Compra'}</span>
                            <span className="row-caption">
                              {r.items.length} {r.items.length === 1 ? 'item' : 'itens'} ·{' '}
                              {new Date(r.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </span>
                          <strong className="receipt-total tabular">{formatCurrency(r.totalPaid)}</strong>
                          {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </button>
                        {isOpen && (
                          <ul className="receipt-items">
                            {r.items.map((item, idx) => {
                              const itemStore = item.storeId ? storeMap[item.storeId] : null;
                              return (
                                <li key={`${item.productId}_${idx}`}>
                                  <span className="row-text">
                                    <span className="receipt-item-name">
                                      {item.name}
                                      {itemStore && itemStore.id !== r.storeId && <span className="store-mini">{itemStore.name}</span>}
                                      {r.profileIds?.length > 1 && item.profileName && <span className="tag">{item.profileName}</span>}
                                    </span>
                                    <span className="row-caption tabular">
                                      +{formatQty(item.qtyAdded, item.unit)} · {formatCurrency(item.unitPrice)}/{item.unit}
                                    </span>
                                  </span>
                                  <strong className="tabular">{formatCurrency(item.totalPaid)}</strong>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </>
        ))}

      {view === 'prices' && (
        <>
          <div className="search-box">
            <Search size={18} />
            <input
              type="search"
              className="search-input"
              placeholder="Buscar produto…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {productsWithPrices.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <LineChart size={28} />
              </span>
              <strong>Sem preços registrados</strong>
              <p>Informe o preço ao colocar itens no carrinho. Depois de finalizar, a evolução aparece aqui.</p>
            </div>
          ) : (
            <ul className="card-list">
              {productsWithPrices.map((p) => {
                const info = getProductPriceInfo(p, settings.priceRefMode, null);
                return (
                  <li key={p.id}>
                    <button type="button" className="price-row" onClick={() => setPriceProductId(p.id)}>
                      <ProductIcon icon={p.icon} customImage={p.customImage} size={40} />
                      <span className="row-text">
                        <span className="row-title">{p.name}</span>
                        <span className="row-caption tabular">
                          Menor: {formatCurrency(info.lowestPrice)} · {p.priceHistory.length} registros
                        </span>
                      </span>
                      <span className="price-row-value tabular">
                        {formatCurrency(info.lastPrice)}
                        <small>/{p.unit}</small>
                        {info.trend === 'down' && <TrendingDown size={14} className="trend down" />}
                        {info.trend === 'up' && <TrendingUp size={14} className="trend up" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {priceProduct && <PriceSheet product={priceProduct} storeMap={storeMap} onClose={() => setPriceProductId(null)} />}
    </>
  );
}
