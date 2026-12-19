import React, { useMemo, useRef, useState } from 'react';
import { ImagePlus, PackagePlus, Pencil, Search, Trash2 } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import ChipSelect from './ui/ChipSelect.jsx';
import Stepper from './ui/Stepper.jsx';
import { CATEGORIES } from '../data/categories.js';
import {
  PRODUCT_ICON_LIST,
  ProductIcon,
  findBestIconMatch,
  getIconsByCategory,
  scoreIconMatch,
} from '../data/productIcons.jsx';
import { UNITS, getUnitMeta } from '../data/units.js';
import { parseDecimal, toInputDecimal } from '../utils/format.js';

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
        ctx.drawImage(img, (img.width - minSide) / 2, (img.height - minSide) / 2, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Cadastro e edição de produto, pensado para o polegar: nome e ícone primeiro, números com − / +. */
const COMMON_UNITS = ['kg', 'g', 'L', 'ml', 'un', 'pct'];

export default function ProductSheet({ product, stores, onSave, onDelete, onClose }) {
  const isEditing = Boolean(product?.id);
  const initialCat = product?.category === 'hortifruti' ? 'verduras' : product?.category || 'mercearia';
  const [name, setName] = useState(product?.name || '');
  const [category, setCategory] = useState(initialCat);
  const [unit, setUnit] = useState(product?.unit || 'un');
  const [currentQty, setCurrentQty] = useState(toInputDecimal(product?.currentQty ?? 0));
  const [minQty, setMinQty] = useState(toInputDecimal(product?.minQty ?? 1));
  const [preferredStoreId, setPreferredStoreId] = useState(product?.preferredStoreId || '');
  const [icon, setIcon] = useState(product?.icon || getIconsByCategory(initialCat)[0].id);
  const [manualIconPicked, setManualIconPicked] = useState(isEditing);
  const [showAllIcons, setShowAllIcons] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  const [customImage, setCustomImage] = useState(product?.customImage || null);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAllUnits, setShowAllUnits] = useState(false);
  const iconSectionRef = useRef(null);
  const unitMeta = getUnitMeta(unit);

  const visibleIcons = useMemo(() => {
    const q = iconSearch.trim();
    if (q) {
      return PRODUCT_ICON_LIST.map((item) => ({ item, score: scoreIconMatch(item, q) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.item);
    }
    if (showAllIcons) return PRODUCT_ICON_LIST;
    const categoryIcons = getIconsByCategory(category);
    const byName = name.trim();
    if (byName.length >= 2) {
      const matched = PRODUCT_ICON_LIST.map((item) => ({ item, score: scoreIconMatch(item, byName) }))
        .filter((x) => x.score >= 40)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.item);
      const ids = new Set(matched.map((i) => i.id));
      return [...matched, ...categoryIcons.filter((i) => !ids.has(i.id))];
    }
    return categoryIcons;
  }, [iconSearch, showAllIcons, category, name]);

  function handleNameChange(next) {
    setName(next);
    setError('');
    if (!manualIconPicked && !customImage) {
      const best = findBestIconMatch(next, category);
      if (best) {
        setIcon(best.id);
        // Sugere também a categoria do ícone encontrado (só em produto novo).
        if (!isEditing && best.category !== category) setCategory(best.category);
      }
    }
  }

  function handleCategoryChange(next) {
    setCategory(next);
    if (!manualIconPicked) {
      const best = findBestIconMatch(name, next);
      if (best && best.category === next) {
        setIcon(best.id);
        return;
      }
      setIcon(getIconsByCategory(next)[0].id);
    }
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setCustomImage(await resizeImageFile(file));
    } catch {
      setError('Não foi possível carregar a foto.');
    }
  }

  function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Dê um nome ao produto.');
      return;
    }
    onSave({
      ...(product || {}),
      name: trimmed,
      category,
      unit,
      currentQty: Math.max(0, parseDecimal(currentQty)),
      minQty: Math.max(0, parseDecimal(minQty)),
      preferredStoreId: preferredStoreId || null,
      icon,
      customImage,
    });
  }

  const footer = (
    <>
      {isEditing &&
        (confirmDelete ? (
          <button type="button" className="btn btn-danger-solid btn-lg" onClick={() => onDelete(product.id)}>
            <Trash2 size={18} />
            Confirmar
          </button>
        ) : (
          <button
            type="button"
            className="icon-btn danger footer-icon"
            onClick={() => setConfirmDelete(true)}
            aria-label="Excluir produto"
          >
            <Trash2 size={20} />
          </button>
        ))}
      <button type="button" className="btn btn-primary btn-lg" onClick={handleSubmit}>
        {isEditing ? 'Salvar alterações' : 'Cadastrar produto'}
      </button>
    </>
  );

  return (
    <BottomSheet
      title={isEditing ? 'Editar produto' : 'Novo produto'}
      icon={isEditing ? <Pencil size={20} /> : <PackagePlus size={20} />}
      onClose={onClose}
      footer={footer}
      size="tall"
    >
      <div className="product-hero">
        <button
          type="button"
          className="product-hero-icon"
          onClick={() => iconSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          aria-label="Escolher ícone"
        >
          <ProductIcon icon={icon} customImage={customImage} size={64} />
          <span className="product-hero-edit">
            <Pencil size={12} />
          </span>
        </button>
        <div className="product-hero-field">
          <label className="field-label" htmlFor="product-name">
            Nome do produto
          </label>
          <input
            id="product-name"
            type="text"
            className={`input ${error ? 'invalid' : ''}`}
            placeholder="Ex.: Arroz, Leite, Detergente"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            enterKeyHint="next"
            autoFocus={!isEditing}
            autoComplete="off"
          />
          {error && <span className="field-error">{error}</span>}
        </div>
      </div>

      <div>
        <span className="field-label">Categoria</span>
        <ChipSelect
          wrap={false}
          label="Categoria"
          value={category}
          onChange={handleCategoryChange}
          options={CATEGORIES.map((c) => ({ value: c.id, label: c.name, dot: c.color }))}
        />
      </div>

      <div>
        <span className="field-label">Unidade de medida</span>
        <ChipSelect
          label="Unidade de medida"
          value={unit}
          onChange={setUnit}
          options={[
            ...UNITS.filter((u) => showAllUnits || COMMON_UNITS.includes(u.id) || u.id === unit),
          ].map((u) => ({ value: u.id, label: u.short }))}
        />
        {!showAllUnits && (
          <button type="button" className="text-btn units-more" onClick={() => setShowAllUnits(true)}>
            Mais unidades (caixa, dúzia, lata…)
          </button>
        )}
      </div>

      <div className="purchase-grid">
        <div>
          <span className="field-label">Tenho agora</span>
          <Stepper value={currentQty} onChange={setCurrentQty} step={unitMeta.step} suffix={unitMeta.short} label="Estoque atual" />
        </div>
        <div>
          <span className="field-label">Mínimo ideal</span>
          <Stepper value={minQty} onChange={setMinQty} step={unitMeta.step} suffix={unitMeta.short} label="Mínimo ideal" />
        </div>
      </div>
      <p className="field-hint flush">Quando "Tenho agora" ficar abaixo do mínimo, o produto entra na lista de compras.</p>

      {stores.length > 0 && (
        <div>
          <span className="field-label">Mercado preferido</span>
          <ChipSelect
            label="Mercado preferido"
            value={preferredStoreId}
            onChange={setPreferredStoreId}
            options={[{ value: '', label: 'Qualquer' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]}
          />
        </div>
      )}

      <div ref={iconSectionRef} className="icon-section">
        <div className="icon-section-head">
          <span className="field-label">Ícone</span>
          <div className="icon-section-actions">
            {customImage ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCustomImage(null)}>
                Usar ícone
              </button>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAllIcons((v) => !v)}>
                {showAllIcons ? 'Sugeridos' : `Ver todos (${PRODUCT_ICON_LIST.length})`}
              </button>
            )}
            <label className="btn btn-secondary btn-sm">
              <ImagePlus size={16} />
              Foto
              <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
            </label>
          </div>
        </div>

        {customImage ? (
          <p className="muted-text">Usando foto própria. Toque em "Usar ícone" para voltar aos ícones.</p>
        ) : (
          <>
            <div className="search-box">
              <Search size={18} />
              <input
                type="search"
                className="search-input"
                placeholder="Buscar ícone (queijo, morango…)"
                value={iconSearch}
                onChange={(e) => setIconSearch(e.target.value)}
              />
            </div>
            <div className="icon-grid">
              {visibleIcons.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`icon-choice ${icon === item.id ? 'selected' : ''}`}
                  onClick={() => {
                    setIcon(item.id);
                    setManualIconPicked(true);
                  }}
                  aria-label={item.label}
                  aria-pressed={icon === item.id}
                  title={item.label}
                >
                  <ProductIcon icon={item.id} size={40} />
                </button>
              ))}
              {visibleIcons.length === 0 && <p className="muted-text">Nenhum ícone encontrado.</p>}
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
}
