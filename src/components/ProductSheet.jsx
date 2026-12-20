import React, { useState } from 'react';
import { ChevronRight, PackagePlus, Pencil, Store, Trash2 } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import Stepper from './ui/Stepper.jsx';
import { getCategoryMeta } from '../data/categories.js';
import { ProductIcon, findBestIconMatch, getIconsByCategory } from '../data/productIcons.jsx';
import { CategorySheet, IconSheet, StorePickSheet, UnitSheet } from './ChoiceSheets.jsx';
import { getUnitMeta, suggestUnit, unitName } from '../data/units.js';
import { parseDecimal, toInputDecimal } from '../utils/format.js';
import { blurOnEnter } from '../utils/keyboard.js';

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

/** Cadastro e edição de produto, pensado para o polegar: nome e ícone primeiro, escolhas em gavetas, números com − / +. */
const COMMON_UNITS = ['kg', 'g', 'L', 'ml', 'un', 'pct'];

export default function ProductSheet({ product, stores, onSave, onDelete, onClose }) {
  const isEditing = Boolean(product?.id);
  const initialCat = product?.category === 'hortifruti' ? 'verduras' : product?.category || 'mercearia';
  const [name, setName] = useState(product?.name || '');
  const [category, setCategory] = useState(initialCat);
  const [unit, setUnit] = useState(product?.unit || 'un');
  const [unitPicked, setUnitPicked] = useState(isEditing);
  const [currentQty, setCurrentQty] = useState(toInputDecimal(product?.currentQty ?? 0));
  const [minQty, setMinQty] = useState(toInputDecimal(product?.minQty ?? 1));
  const [preferredStoreId, setPreferredStoreId] = useState(product?.preferredStoreId || '');
  const [icon, setIcon] = useState(product?.icon || getIconsByCategory(initialCat)[0].id);
  const [manualIconPicked, setManualIconPicked] = useState(isEditing);
  const [customImage, setCustomImage] = useState(product?.customImage || null);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [drawer, setDrawer] = useState(null); // null | 'category' | 'unit' | 'icon' | 'store'
  const [round, setRound] = useState(0); // muda a cada "cadastrar e adicionar outro"
  const unitMeta = getUnitMeta(unit);
  const categoryMeta = getCategoryMeta(category);
  const preferredStore = stores.find((st) => st.id === preferredStoreId) || null;

  function openDrawer(which) {
    document.activeElement?.blur?.(); // fecha o teclado
    setDrawer(which);
  }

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
    if (!unitPicked) {
      const hint = suggestUnit(next);
      if (hint) setUnit(hint);
    }
  }

  function handleCategoryChange(next) {
    setCategory(next);
    setDrawer(null);
    if (!manualIconPicked) {
      const best = findBestIconMatch(name, next);
      if (best && best.category === next) {
        setIcon(best.id);
        return;
      }
      setIcon(getIconsByCategory(next)[0].id);
    }
  }

  function handleUnitChange(next) {
    setUnit(next);
    setUnitPicked(true);
    setDrawer(null);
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

  function buildProduct() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Dê um nome ao produto.');
      document.getElementById('product-name')?.focus();
      return null;
    }
    return {
      ...(product || {}),
      name: trimmed,
      category,
      unit,
      currentQty: Math.max(0, parseDecimal(currentQty)),
      minQty: Math.max(0, parseDecimal(minQty)),
      preferredStoreId: preferredStoreId || null,
      icon,
      customImage,
    };
  }

  function handleSubmit() {
    const data = buildProduct();
    if (data) onSave(data);
  }

  function handleSaveAndNext() {
    const data = buildProduct();
    if (!data) return;
    onSave(data, { keepOpen: true });
    // mantém a categoria (cadastra-se em sequência da mesma seção); limpa o resto
    setName('');
    setUnit('un');
    setUnitPicked(false);
    setCurrentQty('0');
    setMinQty('1');
    setIcon(getIconsByCategory(category)[0].id);
    setManualIconPicked(false);
    setCustomImage(null);
    setError('');
    setRound((r) => r + 1);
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
      {!isEditing && (
        <button type="button" className="btn btn-secondary btn-lg" onClick={handleSaveAndNext}>
          Cadastrar e adicionar outro
        </button>
      )}
      <button type="button" className="btn btn-primary btn-lg" onClick={handleSubmit}>
        {isEditing ? 'Salvar alterações' : 'Cadastrar'}
      </button>
    </>
  );

  const unitOptions = COMMON_UNITS.includes(unit) ? COMMON_UNITS : [...COMMON_UNITS, unit];

  return (
    <>
      <BottomSheet
        title={isEditing ? 'Editar produto' : 'Novo produto'}
        icon={isEditing ? <Pencil size={20} /> : <PackagePlus size={20} />}
        onClose={onClose}
        footer={footer}
        size="tall"
      >
        <div className="product-hero" key={round}>
          <button type="button" className="product-hero-icon" onClick={() => openDrawer('icon')} aria-label="Trocar ícone">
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
              onKeyDown={blurOnEnter}
              enterKeyHint="done"
              autoFocus={!isEditing}
              autoComplete="off"
            />
            {error && <span className="field-error">{error}</span>}
          </div>
        </div>

        <div>
          <span className="field-label">Categoria</span>
          <button type="button" className="select-field" onClick={() => openDrawer('category')} aria-haspopup="dialog">
            <ProductIcon icon={categoryMeta.defaultIcon} size={32} />
            <span className="select-field-value">{categoryMeta.name}</span>
            <span className="select-field-action">Trocar</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>

        <div>
          <span className="field-label">Unidade de medida</span>
          <div className="unit-grid" role="radiogroup" aria-label="Unidade de medida">
            {unitOptions.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={unit === id}
                className={`unit-tile ${unit === id ? 'selected' : ''}`}
                onClick={() => handleUnitChange(id)}
              >
                <strong>{getUnitMeta(id).short}</strong>
                <span>{unitName(id)}</span>
              </button>
            ))}
          </div>
          <button type="button" className="text-btn units-more" onClick={() => openDrawer('unit')}>
            Outras unidades (caixa, dúzia, lata…)
          </button>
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
        <p className="field-hint flush">Abaixo do mínimo, o produto entra na lista de compras.</p>

        {stores.length > 0 && (
          <div>
            <span className="field-label">Mercado preferido (opcional)</span>
            <button type="button" className="select-field" onClick={() => openDrawer('store')} aria-haspopup="dialog">
              <span className={`store-code ${preferredStore ? '' : 'all'}`}>{preferredStore ? preferredStore.code : <Store size={16} />}</span>
              <span className="select-field-value">{preferredStore ? preferredStore.name : 'Qualquer mercado'}</span>
              <span className="select-field-action">Trocar</span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </BottomSheet>

      {drawer === 'category' && <CategorySheet value={category} onPick={handleCategoryChange} onClose={() => setDrawer(null)} />}
      {drawer === 'store' && (
        <StorePickSheet
          stores={stores}
          value={preferredStoreId}
          onPick={(id) => {
            setPreferredStoreId(id);
            setDrawer(null);
          }}
          onClose={() => setDrawer(null)}
        />
      )}
      {drawer === 'unit' && <UnitSheet value={unit} onPick={handleUnitChange} onClose={() => setDrawer(null)} />}
      {drawer === 'icon' && (
        <IconSheet
          icon={icon}
          category={category}
          name={name}
          customImage={customImage}
          onPick={(id) => {
            setIcon(id);
            setManualIconPicked(true);
            setDrawer(null);
          }}
          onPhoto={handleImageUpload}
          onUseIcon={() => setCustomImage(null)}
          onClose={() => setDrawer(null)}
        />
      )}
    </>
  );
}
