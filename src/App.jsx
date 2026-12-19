import React, { useEffect, useMemo, useState } from 'react';
import { History, Package, Settings, ShoppingCart, X } from 'lucide-react';
import Header from './components/Header.jsx';
import HistoryTab from './components/HistoryTab.jsx';
import PresetModal from './components/PresetModal.jsx';
import PriceCompareModal from './components/PriceCompareModal.jsx';
import ProductModal from './components/ProductModal.jsx';
import SettingsTab from './components/SettingsTab.jsx';
import ShoppingTab from './components/ShoppingTab.jsx';
import StockTab from './components/StockTab.jsx';
import { applyTheme } from './data/themes.js';
import { buildDemoState } from './data/demoSeed.js';
import { computePurchaseEntry, roundQty } from './data/units.js';
import { formatQty } from './utils/format.js';
import {
  createId,
  exportStateJson,
  loadState,
  parseImportedBackup,
  saveState,
} from './utils/storage.js';

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export default function App() {
  const [state, setState] = useState(() => {
    const loaded = loadState();
    if (IS_DEMO_MODE && loaded.products.length === 0) {
      return buildDemoState();
    }
    return loaded;
  });
  const [activeNav, setActiveNav] = useState(() =>
    state.products.length === 0 ? 'stock' : 'shopping'
  );
  const [activeStoreFilter, setActiveStoreFilter] = useState('all');
  const [productModal, setProductModal] = useState(null); // null | { mode: 'new' } | { mode: 'edit', product }
  const [showCalculator, setShowCalculator] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [quickPrompt, setQuickPrompt] = useState(null); // null | { type: 'profile' | 'store' }
  const [quickName, setQuickName] = useState('');
  const [quickCode, setQuickCode] = useState('');
  const [toast, setToast] = useState('');

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0],
    [state.profiles, state.activeProfileId]
  );

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    applyTheme({
      mode: state.settings.themeMode,
      paletteId: state.settings.paletteId,
    });
  }, [state.settings.themeMode, state.settings.paletteId]);

  function notify(msg) {
    setToast(msg);
    window.clearTimeout(window.__listStoreToastTimer);
    window.__listStoreToastTimer = window.setTimeout(() => setToast(''), 2800);
  }

  function handleSelectProfile(profileId) {
    setState((prev) => ({ ...prev, activeProfileId: profileId }));
  }

  function handleAddProfile(name) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newProfile = { id: createId('prof'), name: trimmed };
    setState((prev) => ({
      ...prev,
      profiles: [...prev.profiles, newProfile],
      activeProfileId: newProfile.id,
    }));
    notify(`Perfil "${trimmed}" criado!`);
  }

  function handleRenameProfile(id, newName) {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === id ? { ...p, name: newName } : p)),
    }));
    notify('Perfil renomeado!');
  }

  function handleDeleteProfile(id) {
    setState((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const remaining = prev.profiles.filter((p) => p.id !== id);
      return {
        ...prev,
        profiles: remaining,
        activeProfileId: prev.activeProfileId === id ? remaining[0].id : prev.activeProfileId,
        products: prev.products.filter((prod) => prod.profileId !== id),
      };
    });
    notify('Perfil removido.');
  }

  function handleAddStore({ name, code }) {
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
    if (!name.trim() || cleanCode.length < 2) return;
    const newStore = { id: createId('store'), name: name.trim(), code: cleanCode };
    setState((prev) => ({
      ...prev,
      stores: [...prev.stores, newStore],
    }));
    notify(`Mercado ${cleanCode} cadastrado!`);
  }

  function handleDeleteStore(id) {
    setState((prev) => ({
      ...prev,
      stores: prev.stores.filter((s) => s.id !== id),
      products: prev.products.map((p) =>
        p.preferredStoreId === id ? { ...p, preferredStoreId: null } : p
      ),
    }));
    if (activeStoreFilter === id) setActiveStoreFilter('all');
    notify('Supermercado removido.');
  }

  function handleSaveProduct(data) {
    setState((prev) => {
      if (data.id) {
        return {
          ...prev,
          products: prev.products.map((p) => (p.id === data.id ? { ...p, ...data } : p)),
        };
      }
      const created = {
        ...data,
        id: createId('prod'),
        profileId: prev.activeProfileId,
        manualBuy: false,
        priceHistory: [],
      };
      return {
        ...prev,
        products: [...prev.products, created],
      };
    });
    setProductModal(null);
    notify(data.id ? 'Produto atualizado!' : 'Produto cadastrado!');
  }

  function handleDeleteProduct(productId) {
    setState((prev) => {
      const nextDraft = { ...prev.cartDraft };
      delete nextDraft[productId];
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
        cartDraft: nextDraft,
      };
    });
    setProductModal(null);
    notify('Produto excluído.');
  }

  function handleUpdateQty(productId, qty) {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, currentQty: roundQty(qty) } : p
      ),
    }));
  }

  function handleToggleManualBuy(productId, flag) {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, manualBuy: flag } : p
      ),
    }));
  }

  function handleUpdateCartDraft(productId, draftData) {
    setState((prev) => ({
      ...prev,
      cartDraft: {
        ...prev.cartDraft,
        [productId]: draftData,
      },
    }));
  }

  function handleFinalizePurchase(entries) {
    if (!entries.length) return;
    const now = new Date().toISOString();
    const profileMap = Object.fromEntries(state.profiles.map((p) => [p.id, p]));
    const receiptItems = [];
    const touchedProfileIds = new Set();
    const storeCounts = {};

    const updatedProductsMap = {};

    entries.forEach(({ product, draft }) => {
      const calc = computePurchaseEntry({
        packCount: draft.packCount,
        packSize: draft.packSize,
        packUnit: draft.packUnit,
        pricePerPack: draft.pricePerPack,
        productUnit: product.unit,
      });

      if (calc.addedInProductUnit <= 0) return;

      const storeId = draft.storeId || null;
      if (storeId) {
        storeCounts[storeId] = (storeCounts[storeId] || 0) + 1;
      }

      touchedProfileIds.add(product.profileId);

      const packDesc =
        draft.packUnit !== product.unit || Number(draft.packSize) !== 1
          ? `${draft.packCount}× ${formatQty(draft.packSize, draft.packUnit)}`
          : null;

      const nextHistory =
        calc.normalizedUnitPrice > 0
          ? [
              ...(product.priceHistory || []),
              {
                id: createId('ph'),
                date: now,
                storeId,
                unitPrice: calc.normalizedUnitPrice,
                totalPaid: calc.totalPaid,
                qtyAdded: calc.addedInProductUnit,
                packDesc,
              },
            ]
          : product.priceHistory || [];

      updatedProductsMap[product.id] = {
        ...product,
        currentQty: roundQty((product.currentQty || 0) + calc.addedInProductUnit),
        manualBuy: false,
        priceHistory: nextHistory,
      };

      receiptItems.push({
        productId: product.id,
        profileId: product.profileId,
        profileName: profileMap[product.profileId]?.name || '',
        name: product.name,
        unit: product.unit,
        qtyAdded: calc.addedInProductUnit,
        totalPaid: calc.totalPaid,
        unitPrice: calc.normalizedUnitPrice,
        storeId,
      });
    });

    if (receiptItems.length === 0) {
      notify('Informe uma quantidade maior que zero para finalizar.');
      return;
    }

    const totalPaid = receiptItems.reduce((acc, item) => acc + item.totalPaid, 0);
    const dominantStoreId =
      Object.entries(storeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    const newReceipt = {
      id: createId('rec'),
      date: now,
      profileIds: Array.from(touchedProfileIds),
      storeId: dominantStoreId,
      totalPaid,
      items: receiptItems,
    };

    setState((prev) => {
      const nextDraft = { ...prev.cartDraft };
      entries.forEach(({ product }) => {
        delete nextDraft[product.id];
      });

      return {
        ...prev,
        products: prev.products.map((p) => updatedProductsMap[p.id] || p),
        cartDraft: nextDraft,
        receipts: [newReceipt, ...prev.receipts],
      };
    });

    notify(`Compra finalizada! ${entries.length} ${entries.length === 1 ? 'item atualizado' : 'itens atualizados'} no estoque.`);
  }

  function handleImportPreset(preset) {
    setState((prev) => {
      const existingNames = new Set(
        prev.products
          .filter((p) => p.profileId === prev.activeProfileId)
          .map((p) => p.name.trim().toLowerCase())
      );

      const newItems = preset.items
        .filter((item) => !existingNames.has(item.name.trim().toLowerCase()))
        .map((item) => ({
          ...item,
          id: createId('prod'),
          profileId: prev.activeProfileId,
          preferredStoreId: null,
          manualBuy: false,
          customImage: null,
          priceHistory: [],
        }));

      return {
        ...prev,
        products: [...prev.products, ...newItems],
      };
    });
    setShowPresets(false);
    notify(`Lista "${preset.title}" importada!`);
  }

  function handleUpdateSettings(partial) {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }

  function handleExportBackup() {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `list-store-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup exportado!');
  }

  function handleImportBackup(jsonText) {
    try {
      const restored = parseImportedBackup(jsonText);
      setState(restored);
      notify('Backup restaurado com sucesso!');
    } catch (err) {
      notify(err.message || 'Erro ao importar backup.');
    }
  }

  function handleQuickSubmit(e) {
    e.preventDefault();
    if (quickPrompt?.type === 'profile') {
      handleAddProfile(quickName);
    } else if (quickPrompt?.type === 'store') {
      handleAddStore({ name: quickName, code: quickCode });
    }
    setQuickPrompt(null);
    setQuickName('');
    setQuickCode('');
  }

  return (
    <div className="app-shell">
      <Header
        profiles={state.profiles}
        activeProfileId={activeProfile.id}
        onSelectProfile={handleSelectProfile}
        onAddProfile={() => {
          setQuickName('');
          setQuickPrompt({ type: 'profile' });
        }}
        stores={state.stores}
        activeStoreFilter={activeStoreFilter}
        onSelectStoreFilter={setActiveStoreFilter}
        onQuickAddStore={() => {
          setQuickName('');
          setQuickCode('');
          setQuickPrompt({ type: 'store' });
        }}
        themeMode={state.settings.themeMode}
        onToggleTheme={() =>
          handleUpdateSettings({
            themeMode: state.settings.themeMode === 'dark' ? 'light' : 'dark',
          })
        }
        onOpenCalculator={() => setShowCalculator(true)}
        unifiedShoppingList={state.settings.unifiedShoppingList}
        activeNav={activeNav}
      />

      <main className="app-main">
        {activeNav === 'shopping' && (
          <ShoppingTab
            products={state.products}
            profiles={state.profiles}
            activeProfileId={activeProfile.id}
            stores={state.stores}
            activeStoreFilter={activeStoreFilter}
            cartDraft={state.cartDraft}
            settings={state.settings}
            onUpdateCartDraft={handleUpdateCartDraft}
            onFinalizePurchase={handleFinalizePurchase}
            onToggleManualBuy={handleToggleManualBuy}
            onGoToStock={() => setActiveNav('stock')}
            onNotify={notify}
          />
        )}

        {activeNav === 'stock' && (
          <StockTab
            products={state.products}
            activeProfile={activeProfile}
            stores={state.stores}
            activeStoreFilter={activeStoreFilter}
            settings={state.settings}
            onNewProduct={() =>
              setProductModal({
                mode: 'new',
                product: {
                  preferredStoreId: activeStoreFilter !== 'all' ? activeStoreFilter : '',
                },
              })
            }
            onEditProduct={(product) => setProductModal({ mode: 'edit', product })}
            onUpdateQty={handleUpdateQty}
            onToggleManualBuy={handleToggleManualBuy}
            onOpenPresets={() => setShowPresets(true)}
          />
        )}

        {activeNav === 'history' && (
          <HistoryTab
            receipts={state.receipts}
            products={state.products}
            stores={state.stores}
            activeProfile={activeProfile}
          />
        )}

        {activeNav === 'settings' && (
          <SettingsTab
            profiles={state.profiles}
            stores={state.stores}
            settings={state.settings}
            onAddProfile={handleAddProfile}
            onRenameProfile={handleRenameProfile}
            onDeleteProfile={handleDeleteProfile}
            onAddStore={handleAddStore}
            onDeleteStore={handleDeleteStore}
            onUpdateSettings={handleUpdateSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            isDemoMode={IS_DEMO_MODE}
            onResetDemo={() => {
              setState(buildDemoState());
              notify('Dados de teste restaurados!');
            }}
          />
        )}
      </main>

      {/* Navegação Inferior */}
      <nav className="bottom-nav" aria-label="Navegação principal">
        <button
          type="button"
          className={`nav-item ${activeNav === 'shopping' ? 'active' : ''}`}
          onClick={() => setActiveNav('shopping')}
        >
          <ShoppingCart size={20} />
          <span>Compras</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeNav === 'stock' ? 'active' : ''}`}
          onClick={() => setActiveNav('stock')}
        >
          <Package size={20} />
          <span>Estoque</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeNav === 'history' ? 'active' : ''}`}
          onClick={() => setActiveNav('history')}
        >
          <History size={20} />
          <span>Histórico</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeNav === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveNav('settings')}
        >
          <Settings size={20} />
          <span>Ajustes</span>
        </button>
      </nav>

      {/* Modais */}
      {productModal && (
        <ProductModal
          product={productModal.product}
          stores={state.stores}
          onSave={handleSaveProduct}
          onDelete={handleDeleteProduct}
          onClose={() => setProductModal(null)}
        />
      )}

      {showCalculator && <PriceCompareModal onClose={() => setShowCalculator(false)} />}

      {showPresets && (
        <PresetModal
          activeProfileName={activeProfile.name}
          onImportPreset={handleImportPreset}
          onClose={() => setShowPresets(false)}
        />
      )}

      {quickPrompt && (
        <div className="modal-backdrop" onClick={() => setQuickPrompt(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {quickPrompt.type === 'profile' ? 'Novo Perfil' : 'Novo Supermercado'}
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setQuickPrompt(null)}
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleQuickSubmit} className="form-grid">
              <div className="field">
                <label>
                  {quickPrompt.type === 'profile'
                    ? 'Nome do perfil (ex: Lanchonete, Trabalho...)'
                    : 'Nome do supermercado (ex: Atacadão)'}
                </label>
                <input
                  type="text"
                  className="input"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  autoFocus
                />
              </div>

              {quickPrompt.type === 'store' && (
                <div className="field">
                  <label>Sigla (2 a 3 letras, ex: AT, AS)</label>
                  <input
                    type="text"
                    className="input"
                    maxLength={3}
                    style={{ textTransform: 'uppercase' }}
                    value={quickCode}
                    onChange={(e) => setQuickCode(e.target.value.toUpperCase())}
                  />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setQuickPrompt(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
}
