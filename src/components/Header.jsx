import React from 'react';
import { Calculator, ChevronDown, Store } from 'lucide-react';
import { ProfileAvatar } from './ProfileSheet.jsx';

/**
 * Cabeçalho compacto em uma linha:
 * [logo] [Perfil ▾] [Mercado ▾] [calculadora]
 * Os seletores abrem gavetas com a lista completa e o botão "+" sempre visível.
 */
export default function Header({
  activeProfile,
  stores,
  activeStoreFilter,
  onOpenProfiles,
  onOpenStores,
  onOpenCalculator,
  unifiedShoppingList,
  activeNav,
}) {
  const showStore = activeNav === 'shopping' || activeNav === 'stock';
  const unifiedView = unifiedShoppingList && activeNav === 'shopping';
  const activeStore = stores.find((s) => s.id === activeStoreFilter);

  return (
    <header className="app-header">
      <img src="./icon.svg" alt="List Store" className="brand-logo" width="32" height="32" />

      <button
        type="button"
        className="switcher switcher-profile"
        onClick={onOpenProfiles}
        aria-haspopup="dialog"
      >
        <ProfileAvatar name={unifiedView ? 'Todos' : activeProfile.name} active />
        <span className="switcher-text">
          <span className="switcher-label">{unifiedView ? 'Lista unificada' : 'Perfil'}</span>
          <span className="switcher-value">{unifiedView ? 'Todos os perfis' : activeProfile.name}</span>
        </span>
        <ChevronDown size={18} className="switcher-chevron" />
      </button>

      {showStore && (
        <button
          type="button"
          className={`switcher switcher-store ${activeStore ? 'filtered' : ''}`}
          onClick={onOpenStores}
          aria-haspopup="dialog"
          aria-label={`Mercado: ${activeStore ? activeStore.name : 'Todos'}`}
        >
          {activeStore ? (
            <span className="store-code">{activeStore.code}</span>
          ) : (
            <Store size={18} className="switcher-store-icon" />
          )}
          <span className="switcher-text">
            <span className="switcher-label">Mercado</span>
            <span className="switcher-value">{activeStore ? activeStore.code : 'Todos'}</span>
          </span>
          <ChevronDown size={16} className="switcher-chevron" />
        </button>
      )}

      <button
        type="button"
        className="icon-btn"
        onClick={onOpenCalculator}
        aria-label="Calculadora de custo-benefício"
        title="Calculadora de custo-benefício"
      >
        <Calculator size={20} />
      </button>
    </header>
  );
}
