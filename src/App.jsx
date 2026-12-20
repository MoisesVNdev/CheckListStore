import React, { useEffect, useMemo, useState } from 'react';
import { Download, History, Package, RefreshCw, Settings, ShoppingCart, Smartphone, X } from 'lucide-react';
import EventCard from './components/EventCard.jsx';
import EventSheet from './components/EventSheet.jsx';
import Header from './components/Header.jsx';
import HistoryTab from './components/HistoryTab.jsx';
import InstallSheet from './components/InstallSheet.jsx';
import PresetModal from './components/PresetModal.jsx';
import PriceCompareSheet from './components/PriceCompareSheet.jsx';
import ProfileSheet from './components/ProfileSheet.jsx';
import ProductSheet from './components/ProductSheet.jsx';
import SplitSheet from './components/SplitSheet.jsx';
import SettingsTab from './components/SettingsTab.jsx';
import ShoppingTab from './components/ShoppingTab.jsx';
import StockTab from './components/StockTab.jsx';
import StoreSheet from './components/StoreSheet.jsx';
import { applyTheme } from './data/themes.js';
import iconsData from './data/iconsData.json';
import { parseListFile } from './utils/listFile.js';
import { buildDemoState } from './data/demoSeed.js';
import { computePurchaseEntry, getUnitMeta, roundQty } from './data/units.js';
import { EVENT_PRESETS, buildEventItems } from './data/presets.js';
import { formatQty } from './utils/format.js';
import {
  createId,
  exportStateJson,
  loadState,
  parseImportedBackup,
  saveState,
} from './utils/storage.js';
import { usePwa } from './utils/pwa.js';

const INSTALL_TIP_KEY = 'liststore_install_tip_dismissed';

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
  const [openSheet, setOpenSheet] = useState(null); // null | 'profiles' | 'stores' | 'event' | 'split'
  const [toast, setToast] = useState('');
  const [showInstall, setShowInstall] = useState(false);
  const [installTipDismissed, setInstallTipDismissed] = useState(
    () => localStorage.getItem(INSTALL_TIP_KEY) === '1'
  );
  const [storageFull, setStorageFull] = useState(false);
  const pwa = usePwa();

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0],
    [state.profiles, state.activeProfileId]
  );

  useEffect(() => {
    // Se o armazenamento do aparelho encher, avisa em vez de perder dados em silêncio.
    setStorageFull(!saveState(state));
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

  function handleCreateEvent({ name, date, people, presetId }) {
    const preset = EVENT_PRESETS.find((p) => p.id === presetId);
    setState((prev) => {
      const names = new Set(prev.profiles.map((p) => p.name.toLowerCase()));
      let finalName = name;
      for (let n = 2; names.has(finalName.toLowerCase()); n += 1) finalName = `${name} (${n})`;
      const profile = {
        id: createId('prof'),
        name: finalName,
        kind: 'event',
        event: { date, people, participants: [], expenses: [], pixKey: '' },
      };
      const items = preset ? buildEventItems(preset, people, (u) => getUnitMeta(u).step) : [];
      const products = items.map((item) => ({
        id: createId('prod'),
        profileId: profile.id,
        ...item,
        preferredStoreId: null,
        manualBuy: false,
        customImage: null,
        priceHistory: [],
      }));
      return {
        ...prev,
        profiles: [...prev.profiles, profile],
        activeProfileId: profile.id,
        products: [...prev.products, ...products],
      };
    });
    setOpenSheet(null);
    setActiveNav('shopping');
    notify(`Evento "${name}" criado!`);
  }

  function handleChangeEvent(profileId, nextEvent) {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === profileId ? { ...p, event: nextEvent } : p)),
    }));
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
        // recibos que só tinham itens deste evento somem junto
        receipts:
          prev.profiles.find((p) => p.id === id)?.kind === 'event'
            ? prev.receipts.filter((r) => !(r.profileIds.length > 0 && r.profileIds.every((pid) => pid === id)))
            : prev.receipts,
        cartDraft: Object.fromEntries(
          Object.entries(prev.cartDraft).filter(([productId]) =>
            prev.products.some((prod) => prod.id === productId && prod.profileId !== id)
          )
        ),
      };
    });
    notify(state.profiles.find((p) => p.id === id)?.kind === 'event' ? 'Evento excluído.' : 'Perfil removido.');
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

  function handleSaveProduct(data, { keepOpen = false } = {}) {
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
    if (!keepOpen) setProductModal(null);
    notify(data.id ? 'Produto atualizado!' : keepOpen ? 'Produto cadastrado. Pode digitar o próximo!' : 'Produto cadastrado!');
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

  function handleDeleteProducts(ids) {
    if (!ids.length) return;
    const remove = new Set(ids);
    setState((prev) => {
      const nextDraft = { ...prev.cartDraft };
      ids.forEach((id) => delete nextDraft[id]);
      return {
        ...prev,
        products: prev.products.filter((p) => !remove.has(p.id)),
        cartDraft: nextDraft,
      };
    });
    notify(ids.length === 1 ? 'Produto excluído.' : `${ids.length} produtos excluídos.`);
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

  function handleUpdateCartDrafts(updates) {
    setState((prev) => ({
      ...prev,
      cartDraft: { ...prev.cartDraft, ...updates },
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

    // Compra de um evento vira gasto para dividir (quem pagou fica em aberto).
    const touched = Array.from(touchedProfileIds);
    const eventId = touched.length === 1 && profileMap[touched[0]]?.kind === 'event' ? touched[0] : null;
    const storeName = dominantStoreId ? state.stores.find((s) => s.id === dominantStoreId)?.name : '';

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
        profiles: eventId
          ? prev.profiles.map((p) =>
              p.id === eventId
                ? {
                    ...p,
                    event: {
                      ...p.event,
                      expenses: [
                        ...p.event.expenses,
                        {
                          id: createId('gas'),
                          desc: storeName ? `Compra — ${storeName}` : 'Compra',
                          amount: totalPaid,
                          paidBy: null,
                          sharedWith: null,
                          receiptId: newReceipt.id,
                          date: now,
                        },
                      ],
                    },
                  }
                : p
            )
          : prev.profiles,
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

  function handleImportList(text) {
    try {
      const list = parseListFile(text, { validIcons: new Set(Object.keys(iconsData)) });
      setState((prev) => {
        // nome único: "Churrasco", "Churrasco (2)"…
        const names = new Set(prev.profiles.map((p) => p.name.toLowerCase()));
        let name = list.name;
        for (let n = 2; names.has(name.toLowerCase()); n += 1) name = `${list.name} (${n})`;
        const profile = {
          id: createId('prof'),
          name,
          ...(list.eventDate ? { kind: 'event', event: { date: list.eventDate, participants: [], expenses: [], pixKey: '' } } : {}),
        };
        const storeByName = Object.fromEntries(prev.stores.map((s) => [s.name.toLowerCase(), s.id]));
        const products = list.items.map((item) => ({
          id: createId('prod'),
          profileId: profile.id,
          name: item.name,
          category: item.category,
          icon: item.icon,
          unit: item.unit,
          minQty: item.minQty,
          currentQty: item.currentQty,
          preferredStoreId: (item.store && storeByName[item.store.toLowerCase()]) || null,
          manualBuy: false,
          customImage: null,
          priceHistory: [],
        }));
        return {
          ...prev,
          profiles: [...prev.profiles, profile],
          activeProfileId: profile.id,
          products: [...prev.products, ...products],
        };
      });
      setActiveNav('shopping');
      notify(`Lista "${list.name}" recebida com ${list.items.length} ${list.items.length === 1 ? 'item' : 'itens'}.`);
    } catch (err) {
      notify(err.message || 'Não foi possível abrir a lista.');
    }
  }

  function dismissInstallTip() {
    localStorage.setItem(INSTALL_TIP_KEY, '1');
    setInstallTipDismissed(true);
  }

  async function handlePromptInstall() {
    const accepted = await pwa.promptInstall();
    setShowInstall(false);
    if (accepted) notify('App instalado! Procure o List Store na tela inicial.');
  }

  const showInstallTip =
    !pwa.installed && !installTipDismissed && activeNav === 'shopping' && state.products.length > 0;

  return (
    <div className="app-shell">
      <Header
        activeProfile={activeProfile}
        stores={state.stores}
        activeStoreFilter={activeStoreFilter}
        onOpenProfiles={() => setOpenSheet('profiles')}
        onOpenStores={() => setOpenSheet('stores')}
        onOpenCalculator={() => setShowCalculator(true)}
        unifiedShoppingList={state.settings.unifiedShoppingList}
        activeNav={activeNav}
      />

      <main className="app-main">
        {storageFull && (
          <div className="alert-banner danger" role="alert">
            <span>
              <strong>Memória do navegador cheia.</strong> As últimas mudanças podem não ser salvas. Exporte um backup em
              Ajustes e apague fotos de produtos.
            </span>
          </div>
        )}

        {pwa.updateReady && (
          <div className="alert-banner" role="status">
            <RefreshCw size={18} />
            <span>Nova versão disponível.</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={pwa.applyUpdate}>
              Atualizar
            </button>
          </div>
        )}

        {showInstallTip && (
          <div className="alert-banner">
            <Smartphone size={18} />
            <span>Instale o app na tela inicial para usar no mercado, mesmo sem internet.</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowInstall(true)}>
              Como?
            </button>
            <button type="button" className="icon-btn" onClick={dismissInstallTip} aria-label="Dispensar dica">
              <X size={18} />
            </button>
          </div>
        )}

        {activeNav === 'shopping' && activeProfile.kind === 'event' && !state.settings.unifiedShoppingList && (
          <EventCard
            key={activeProfile.id}
            profile={activeProfile}
            spent={activeProfile.event.expenses.reduce((acc, x) => acc + (Number(x.amount) || 0), 0)}
            onOpenSplit={() => setOpenSheet('split')}
            onDelete={() => handleDeleteProfile(activeProfile.id)}
          />
        )}

        <div key={activeNav} className="tab-view">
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
            onUpdateCartDrafts={handleUpdateCartDrafts}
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
            onDeleteProducts={handleDeleteProducts}
            onOpenPresets={() => setShowPresets(true)}
          />
        )}

        {activeNav === 'history' && (
          <HistoryTab
            receipts={state.receipts}
            products={state.products}
            stores={state.stores}
            activeProfile={activeProfile}
            settings={state.settings}
          />
        )}

        {activeNav === 'settings' && (
          <SettingsTab
            profiles={state.profiles}
            stores={state.stores}
            settings={state.settings}
            onOpenProfiles={() => setOpenSheet('profiles')}
            onOpenStores={() => setOpenSheet('stores')}
            onUpdateSettings={handleUpdateSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onImportList={handleImportList}
            installSlot={
              pwa.installed ? null : (
                <button type="button" className="settings-row" onClick={() => setShowInstall(true)}>
                  <span className="settings-row-icon">
                    <Download size={20} />
                  </span>
                  <span className="row-text">
                    <span className="row-title">Instalar na tela inicial</span>
                    <span className="row-caption">Abre como app e funciona offline</span>
                  </span>
                </button>
              )
            }
            isDemoMode={IS_DEMO_MODE}
            onResetDemo={() => {
              setState(buildDemoState());
              notify('Dados de demonstração restaurados!');
            }}
          />
        )}
        </div>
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
        <ProductSheet
          product={productModal.product}
          stores={state.stores}
          onSave={handleSaveProduct}
          onDelete={handleDeleteProduct}
          onClose={() => setProductModal(null)}
        />
      )}

      {showCalculator && <PriceCompareSheet onClose={() => setShowCalculator(false)} />}

      {showPresets && (
        <PresetModal
          activeProfileName={activeProfile.name}
          onImportPreset={handleImportPreset}
          onClose={() => setShowPresets(false)}
        />
      )}

      {openSheet === 'profiles' && (
        <ProfileSheet
          profiles={state.profiles}
          products={state.products}
          activeProfileId={activeProfile.id}
          onSelect={handleSelectProfile}
          onAdd={handleAddProfile}
          onRename={handleRenameProfile}
          onDelete={handleDeleteProfile}
          onNewEvent={() => setOpenSheet('event')}
          onClose={() => setOpenSheet(null)}
        />
      )}

      {openSheet === 'event' && <EventSheet onCreate={handleCreateEvent} onClose={() => setOpenSheet(null)} />}

      {openSheet === 'split' && activeProfile.kind === 'event' && (
        <SplitSheet
          profile={activeProfile}
          onChange={(next) => handleChangeEvent(activeProfile.id, next)}
          onNotify={notify}
          onClose={() => setOpenSheet(null)}
        />
      )}

      {openSheet === 'stores' && (
        <StoreSheet
          stores={state.stores}
          activeStoreFilter={activeStoreFilter}
          onSelect={setActiveStoreFilter}
          onAdd={handleAddStore}
          onDelete={handleDeleteStore}
          onClose={() => setOpenSheet(null)}
        />
      )}

      {showInstall && (
        <InstallSheet
          ios={pwa.ios}
          canPromptInstall={pwa.canPromptInstall}
          onPromptInstall={handlePromptInstall}
          onClose={() => setShowInstall(false)}
        />
      )}

      {toast && (
        <div className="toast-banner" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
