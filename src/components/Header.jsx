import React from 'react';
import { Calculator, Moon, Plus, Store, Sun } from 'lucide-react';

export default function Header({
  profiles,
  activeProfileId,
  onSelectProfile,
  onAddProfile,
  stores,
  activeStoreFilter,
  onSelectStoreFilter,
  onQuickAddStore,
  themeMode,
  onToggleTheme,
  onOpenCalculator,
  unifiedShoppingList,
  activeNav,
}) {
  const showUnifiedBanner = unifiedShoppingList && activeNav === 'shopping';

  return (
    <header className="app-header">
      <div className="header-top-row">
        <div className="brand-mark">
          <img src="./icon.svg" alt="List Store" className="brand-logo" />
          <span className="brand-title">List Store</span>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn-icon"
            onClick={onOpenCalculator}
            title="Calculadora de Custo-Benefício"
            aria-label="Calculadora de Custo-Benefício"
          >
            <Calculator size={18} />
          </button>
          <button
            type="button"
            className="btn-icon"
            onClick={onToggleTheme}
            title={themeMode === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
            aria-label="Alternar tema claro e escuro"
          >
            {themeMode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>

      {/* Abas dinâmicas de Perfis */}
      <div className="scroll-tabs" role="tablist" aria-label="Perfis de estoque">
        {showUnifiedBanner ? (
          <span className="profile-tab active">Todos os perfis (Lista unificada)</span>
        ) : (
          profiles.map((profile) => (
            <button
              key={profile.id}
              type="button"
              role="tab"
              aria-selected={profile.id === activeProfileId}
              className={`profile-tab ${profile.id === activeProfileId ? 'active' : ''}`}
              onClick={() => onSelectProfile(profile.id)}
            >
              {profile.name}
            </button>
          ))
        )}

        <button
          type="button"
          className="profile-tab-add"
          onClick={onAddProfile}
          title="Adicionar novo perfil"
          aria-label="Adicionar novo perfil"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Abas de Supermercados (visível em Compras e Estoque) */}
      {(activeNav === 'shopping' || activeNav === 'stock') && (
        <div className="scroll-tabs store-tabs-row" role="tablist" aria-label="Filtro por supermercado">
          <button
            type="button"
            role="tab"
            aria-selected={activeStoreFilter === 'all'}
            className={`store-tab ${activeStoreFilter === 'all' ? 'active' : ''}`}
            onClick={() => onSelectStoreFilter('all')}
          >
            <Store size={14} />
            Todos
          </button>

          {stores.map((store) => (
            <button
              key={store.id}
              type="button"
              role="tab"
              aria-selected={activeStoreFilter === store.id}
              className={`store-tab ${activeStoreFilter === store.id ? 'active' : ''}`}
              onClick={() => onSelectStoreFilter(store.id)}
              title={store.name}
            >
              {store.code} · {store.name}
            </button>
          ))}

          <button
            type="button"
            className="store-tab"
            onClick={onQuickAddStore}
            title="Cadastrar supermercado"
          >
            + Mercado
          </button>
        </div>
      )}
    </header>
  );
}
