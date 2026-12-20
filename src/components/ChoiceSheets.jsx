import React, { useMemo, useState } from 'react';
import { Check, ImagePlus, Search, Shapes, Store, Tag } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import { CATEGORIES } from '../data/categories.js';
import { PRODUCT_ICON_LIST, ProductIcon, getIconsByCategory, scoreIconMatch } from '../data/productIcons.jsx';
import { UNIT_GROUPS, getUnitMeta, unitName } from '../data/units.js';

/** Gaveta de categoria: grade de 3 colunas, tudo visível, sem rolar para o lado. */
export function CategorySheet({ value, onPick, onClose }) {
  return (
    <BottomSheet title="Categoria" icon={<Tag size={20} />} onClose={onClose}>
      <div className="pick-grid cols-3" role="radiogroup" aria-label="Categoria">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={value === c.id}
            className={`pick-tile ${value === c.id ? 'selected' : ''}`}
            onClick={() => onPick(c.id)}
          >
            <ProductIcon icon={c.defaultIcon} size={40} />
            <span className="pick-tile-label">{c.name}</span>
            <span className="pick-tile-bar" style={{ background: c.color }} aria-hidden="true" />
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}

/** Gaveta com todas as unidades, agrupadas e com o nome por extenso. */
export function UnitSheet({ value, onPick, onClose }) {
  return (
    <BottomSheet title="Unidade de medida" icon={<Shapes size={20} />} onClose={onClose}>
      {UNIT_GROUPS.map((g) => (
        <section key={g.id} className="unit-group">
          <h3 className="section-title">{g.title}</h3>
          <div className="pick-grid cols-2" role="radiogroup" aria-label={g.title}>
            {g.units.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={value === id}
                className={`unit-tile ${value === id ? 'selected' : ''}`}
                onClick={() => onPick(id)}
              >
                <strong>{getUnitMeta(id).short}</strong>
                <span>{unitName(id)}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </BottomSheet>
  );
}

/** Gaveta de ícone: sugeridos pelo nome e categoria, busca, catálogo todo e foto própria. */
export function IconSheet({ icon, category, name, customImage, onPick, onPhoto, onUseIcon, onClose }) {
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const visible = useMemo(() => {
    const q = search.trim();
    if (q) {
      return PRODUCT_ICON_LIST.map((item) => ({ item, score: scoreIconMatch(item, q) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.item);
    }
    if (showAll) return PRODUCT_ICON_LIST;
    const inCategory = getIconsByCategory(category);
    const byName = name.trim();
    if (byName.length >= 2) {
      const matched = PRODUCT_ICON_LIST.map((item) => ({ item, score: scoreIconMatch(item, byName) }))
        .filter((x) => x.score >= 40)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.item);
      const ids = new Set(matched.map((i) => i.id));
      return [...matched, ...inCategory.filter((i) => !ids.has(i.id))];
    }
    return inCategory;
  }, [search, showAll, category, name]);

  return (
    <BottomSheet
      title="Ícone do produto"
      icon={<ProductIcon icon={icon} customImage={customImage} size={28} />}
      size="tall"
      onClose={onClose}
      footer={
        <>
          <label className="btn btn-secondary btn-lg">
            <ImagePlus size={18} />
            Usar uma foto
            <input type="file" accept="image/*" hidden onChange={onPhoto} />
          </label>
          <button type="button" className="btn btn-primary btn-lg" onClick={onClose}>
            Pronto
          </button>
        </>
      }
    >
      {customImage ? (
        <div className="icon-photo">
          <ProductIcon icon={icon} customImage={customImage} size={96} />
          <p className="muted-text">Usando foto própria.</p>
          <button type="button" className="btn btn-secondary" onClick={onUseIcon}>
            Voltar aos ícones
          </button>
        </div>
      ) : (
        <>
          <div className="search-box">
            <Search size={18} />
            <input
              type="search"
              className="search-input"
              placeholder="Buscar ícone (queijo, morango…)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar ícone"
            />
          </div>
          <div className="icon-grid">
            {visible.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`icon-choice ${icon === item.id ? 'selected' : ''}`}
                onClick={() => onPick(item.id)}
                aria-label={item.label}
                aria-pressed={icon === item.id}
                title={item.label}
              >
                <ProductIcon icon={item.id} size={40} />
              </button>
            ))}
            {visible.length === 0 && <p className="muted-text">Nenhum ícone encontrado.</p>}
          </div>
          {!search.trim() && (
            <button type="button" className="text-btn units-more" onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'Mostrar só os sugeridos' : `Ver todos os ${PRODUCT_ICON_LIST.length} ícones`}
            </button>
          )}
        </>
      )}
    </BottomSheet>
  );
}

/** Gaveta de mercado preferido: "Qualquer mercado" e a lista de mercados cadastrados. */
export function StorePickSheet({ stores, value, onPick, onClose }) {
  const rows = [{ id: '', name: 'Qualquer mercado', code: '' }, ...stores];
  return (
    <BottomSheet title="Mercado preferido" subtitle="Onde você costuma comprar este produto." icon={<Store size={20} />} onClose={onClose}>
      <div className="pick-list" role="radiogroup" aria-label="Mercado preferido">
        {rows.map((r) => (
          <button
            key={r.id || 'any'}
            type="button"
            role="radio"
            aria-checked={value === r.id}
            className={`pick-row ${value === r.id ? 'selected' : ''}`}
            onClick={() => onPick(r.id)}
          >
            <span className={`store-code ${r.id ? '' : 'all'}`}>{r.id ? r.code : <Store size={16} />}</span>
            <span className="pick-row-name">{r.name}</span>
            {value === r.id && <Check size={20} aria-hidden="true" />}
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}
