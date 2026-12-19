import React, { useMemo, useState } from 'react';
import { ListPlus, Plus, Search } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import { ProductIcon } from '../data/productIcons.jsx';
import { formatQty } from '../utils/format.js';

/** Adicionar à lista itens que ainda não estão abaixo do mínimo (promoção, prevenção). */
export default function ExtraSheet({ candidates, onAdd, onClose }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? candidates.filter((c) => c.name.toLowerCase().includes(q)) : candidates;
  }, [candidates, query]);

  return (
    <BottomSheet
      title="Adicionar à lista"
      subtitle="Itens do estoque que ainda não estão faltando."
      icon={<ListPlus size={20} />}
      onClose={onClose}
      size="tall"
    >
      {candidates.length > 6 && (
        <div className="search-box">
          <Search size={18} />
          <input
            type="search"
            className="search-input"
            placeholder="Buscar no estoque…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}

      {candidates.length === 0 ? (
        <p className="muted-text">Todos os seus produtos já estão na lista de compras.</p>
      ) : (
        <ul className="row-list">
          {filtered.map((item) => (
            <li key={item.id} className="row-item">
              <div className="row-main">
                <div className="row-button static">
                  <ProductIcon icon={item.icon} customImage={item.customImage} size={40} />
                  <span className="row-text">
                    <span className="row-title">{item.name}</span>
                    <span className="row-caption tabular">
                      Tem {formatQty(item.currentQty, item.unit)} · mín. {formatQty(item.minQty, item.unit)}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  className="icon-btn filled"
                  aria-label={`Adicionar ${item.name} à lista`}
                  onClick={() => onAdd(item)}
                >
                  <Plus size={20} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </BottomSheet>
  );
}
