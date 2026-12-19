import React, { useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories.js';
import {
  PRODUCT_ICON_LIST,
  ProductIcon,
  findBestIconMatch,
  getIconsByCategory,
  scoreIconMatch,
} from '../data/productIcons.jsx';
import { UNITS } from '../data/units.js';

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ProductModal({
  product,
  stores,
  onSave,
  onDelete,
  onClose,
}) {
  const isEditing = Boolean(product?.id);
  const initialCat = product?.category === 'hortifruti' ? 'verduras' : (product?.category || 'mercearia');
  const [name, setName] = useState(product?.name || '');
  const [category, setCategory] = useState(initialCat);
  const [unit, setUnit] = useState(product?.unit || 'un');
  const [currentQty, setCurrentQty] = useState(
    product?.currentQty !== undefined ? String(product.currentQty) : '0'
  );
  const [minQty, setMinQty] = useState(
    product?.minQty !== undefined ? String(product.minQty) : '1'
  );
  const [preferredStoreId, setPreferredStoreId] = useState(product?.preferredStoreId || '');
  const [icon, setIcon] = useState(product?.icon || getIconsByCategory(initialCat)[0].id);
  const [manualIconPicked, setManualIconPicked] = useState(isEditing);
  const [showAllIcons, setShowAllIcons] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  const [customImage, setCustomImage] = useState(product?.customImage || null);
  const [error, setError] = useState('');

  const qIcon = iconSearch.trim();
  const effectiveQuery = qIcon || name.trim();
  const categoryIcons = getIconsByCategory(category);

  let visibleIcons;
  if (qIcon) {
    visibleIcons = PRODUCT_ICON_LIST
      .map((item) => ({ item, score: scoreIconMatch(item, qIcon) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
  } else if (showAllIcons) {
    visibleIcons = PRODUCT_ICON_LIST;
  } else if (effectiveQuery.length >= 2) {
    const matchedAll = PRODUCT_ICON_LIST
      .map((item) => ({ item, score: scoreIconMatch(item, effectiveQuery) }))
      .filter((x) => x.score >= 40)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
    const matchedIds = new Set(matchedAll.map((i) => i.id));
    visibleIcons = [...matchedAll, ...categoryIcons.filter((i) => !matchedIds.has(i.id))];
  } else {
    visibleIcons = categoryIcons;
  }

  function handleNameChange(nextName) {
    setName(nextName);
    if (!manualIconPicked && !customImage) {
      const best = findBestIconMatch(nextName, category);
      if (best) {
        setIcon(best.id);
      }
    }
  }

  function handleCategoryChange(nextCategory) {
    setCategory(nextCategory);
    if (!manualIconPicked) {
      const best = findBestIconMatch(name, nextCategory);
      if (best) {
        setIcon(best.id);
        return;
      }
    }
    const catIcons = getIconsByCategory(nextCategory);
    if (!catIcons.some((i) => i.id === icon)) {
      setIcon(catIcons[0].id);
    }
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      setCustomImage(dataUrl);
    } catch {
      setError('Não foi possível carregar a imagem.');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Informe o nome do produto.');
      return;
    }

    onSave({
      ...(product || {}),
      name: trimmed,
      category,
      unit,
      currentQty: Math.max(0, parseFloat(currentQty) || 0),
      minQty: Math.max(0, parseFloat(minQty) || 0),
      preferredStoreId: preferredStoreId || null,
      icon,
      customImage,
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? 'Editar Produto' : 'Novo Produto'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label>Nome do insumo / produto</label>
            <input
              type="text"
              className="input"
              placeholder="Ex: Batata, Extrato de Tomate, Leite..."
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-grid form-grid-2">
            <div className="field">
              <label>Categoria</label>
              <select
                className="select"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Unidade de medida</label>
              <select
                className="select"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                {UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid form-grid-2">
            <div className="field">
              <label>Estoque Atual ({unit})</label>
              <input
                type="number"
                step="any"
                min="0"
                inputMode="decimal"
                className="input"
                value={currentQty}
                onChange={(e) => setCurrentQty(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Mínimo Ideal ({unit})</label>
              <input
                type="number"
                step="any"
                min="0"
                inputMode="decimal"
                className="input"
                value={minQty}
                onChange={(e) => setMinQty(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Supermercado preferido (opcional)</label>
            <select
              className="select"
              value={preferredStoreId}
              onChange={(e) => setPreferredStoreId(e.target.value)}
            >
              <option value="">Sem preferência (aparece em Todos)</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <label>Ícone ({visibleIcons.length})</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {!customImage && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ minHeight: 30, padding: '2px 8px', fontSize: '0.76rem' }}
                    onClick={() => setShowAllIcons((v) => !v)}
                  >
                    {showAllIcons ? 'Só da categoria' : `Ver todos (${PRODUCT_ICON_LIST.length})`}
                  </button>
                )}
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', minHeight: 30, padding: '2px 8px', fontSize: '0.76rem' }}>
                  <ImagePlus size={14} />
                  Foto
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageUpload}
                  />
                </label>
                {customImage && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ minHeight: 30, padding: '2px 8px', fontSize: '0.76rem' }}
                    onClick={() => setCustomImage(null)}
                  >
                    Usar ícone
                  </button>
                )}
              </div>
            </div>

            {customImage ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0' }}>
                <ProductIcon customImage={customImage} size={48} />
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Foto personalizada selecionada
                </span>
              </div>
            ) : (
              <>
                <input
                  type="search"
                  className="input"
                  style={{ minHeight: 38, padding: '6px 10px', fontSize: '0.88rem' }}
                  placeholder="Buscar ícone (ex: queijo, morango, detergente...)"
                  value={iconSearch}
                  onChange={(e) => setIconSearch(e.target.value)}
                />
                <div className="icon-picker-grid">
                  {visibleIcons.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`icon-choice ${icon === item.id ? 'selected' : ''}`}
                      onClick={() => {
                        setIcon(item.id);
                        setManualIconPicked(true);
                      }}
                      title={item.label}
                    >
                      <ProductIcon icon={item.id} size={36} />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {error && (
            <div style={{ color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 600 }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 4 }}>
            {isEditing ? (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => onDelete(product.id)}
              >
                <Trash2 size={16} />
                Excluir
              </button>
            ) : (
              <span />
            )}

            <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Salvar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
