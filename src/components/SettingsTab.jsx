import React from 'react';
import {
  ChevronRight,
  Download,
  FileUp,
  Info,
  Layers,
  Moon,
  RotateCcw,
  Store,
  Sun,
  Upload,
  Users,
} from 'lucide-react';
import { COLOR_PALETTES } from '../data/themes.js';
import Segmented from './ui/Segmented.jsx';

export const APP_VERSION = '3.1.1';

function SettingsRow({ icon, title, caption, trailing, onClick, as = 'button', children }) {
  const content = (
    <>
      <span className="settings-row-icon">{icon}</span>
      <span className="row-text">
        <span className="row-title">{title}</span>
        {caption && <span className="row-caption">{caption}</span>}
      </span>
      {trailing}
      {children}
    </>
  );
  if (as === 'label') return <label className="settings-row">{content}</label>;
  if (as === 'div') return <div className="settings-row">{content}</div>;
  return (
    <button type="button" className="settings-row" onClick={onClick}>
      {content}
    </button>
  );
}

export default function SettingsTab({
  profiles,
  stores,
  settings,
  onOpenProfiles,
  onOpenStores,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onImportList,
  isDemoMode,
  onResetDemo,
  installSlot = null,
}) {
  function handleFileImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImportBackup(String(reader.result || ''));
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleListImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImportList(String(reader.result || ''));
    reader.readAsText(file);
    e.target.value = '';
  }

  const chevron = <ChevronRight size={18} className="row-chevron" />;

  return (
    <div className="settings">
      <section className="settings-section">
        <h3 className="section-title">Organização</h3>
        <div className="settings-group">
          <SettingsRow
            icon={<Users size={20} />}
            title="Perfis"
            caption={`${profiles.length} ${profiles.length === 1 ? 'perfil' : 'perfis'}: ${profiles.map((p) => p.name).join(', ')}`}
            trailing={chevron}
            onClick={onOpenProfiles}
          />
          <SettingsRow
            icon={<Store size={20} />}
            title="Mercados"
            caption={stores.length ? stores.map((s) => s.name).join(' · ') : 'Nenhum cadastrado'}
            trailing={chevron}
            onClick={onOpenStores}
          />
        </div>
      </section>

      <section className="settings-section">
        <h3 className="section-title">Compras</h3>
        <div className="settings-group padded">
          <span className="field-label">Ao tocar no quadradinho do item</span>
          <Segmented
            label="Ao tocar no quadradinho do item"
            value={settings.cartCheckMode === 'direct' ? 'direct' : 'confirm'}
            onChange={(v) => onUpdateSettings({ cartCheckMode: v })}
            options={[
              { value: 'confirm', label: 'Marcar e confirmar' },
              { value: 'direct', label: 'Direto no carrinho' },
            ]}
          />
          <p className="settings-hint">
            {settings.cartCheckMode === 'direct'
              ? 'Cada toque já coloca o item no carrinho.'
              : 'Marque vários itens e toque em "Confirmar" para pôr todos no carrinho de uma vez.'}
          </p>
          <span className="field-label spaced">Preço de referência na lista</span>
          <Segmented
            label="Preço de referência"
            value={settings.priceRefMode}
            onChange={(v) => onUpdateSettings({ priceRefMode: v })}
            options={[
              { value: 'last', label: 'Último pago' },
              { value: 'lowest', label: 'Menor já pago' },
            ]}
          />
        </div>
        <div className="settings-group">
          <SettingsRow
            as="label"
            icon={<Layers size={20} />}
            title="Lista unificada"
            caption="Junta os itens de todos os perfis numa só lista de compras."
            trailing={
              <>
                <input
                  type="checkbox"
                  className="visually-hidden"
                  checked={Boolean(settings.unifiedShoppingList)}
                  onChange={(e) => onUpdateSettings({ unifiedShoppingList: e.target.checked })}
                />
                <span className={`switch ${settings.unifiedShoppingList ? 'on' : ''}`} aria-hidden="true" />
              </>
            }
          />
        </div>
      </section>

      <section className="settings-section">
        <h3 className="section-title">Aparência</h3>
        <div className="settings-group padded">
          <Segmented
            label="Tema"
            value={settings.themeMode}
            onChange={(v) => onUpdateSettings({ themeMode: v })}
            options={[
              { value: 'light', label: 'Claro', icon: <Sun size={16} /> },
              { value: 'dark', label: 'Escuro', icon: <Moon size={16} /> },
            ]}
          />
          <span className="field-label spaced">Cor de destaque</span>
          <div className="swatches" role="radiogroup" aria-label="Cor de destaque">
            {COLOR_PALETTES.map((pal) => (
              <button
                key={pal.id}
                type="button"
                role="radio"
                aria-checked={settings.paletteId === pal.id}
                className={`swatch ${settings.paletteId === pal.id ? 'active' : ''}`}
                onClick={() => onUpdateSettings({ paletteId: pal.id })}
                title={pal.name}
              >
                <span style={{ background: pal.swatch }} />
                <small>{pal.name.split(' ')[0]}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3 className="section-title">Seus dados</h3>
        <p className="settings-note">
          Tudo fica salvo só neste aparelho. Faça um backup para guardar ou passar para outro celular.
        </p>
        <div className="settings-group">
          <SettingsRow as="label" icon={<FileUp size={20} />} title="Receber lista de arquivo" caption="Abre uma lista enviada por alguém (vira um perfil novo)" trailing={chevron}>
            <input type="file" accept="application/json,.json" hidden onChange={handleListImport} />
          </SettingsRow>
          <SettingsRow icon={<Download size={20} />} title="Exportar backup" caption="Gera um arquivo .json" trailing={chevron} onClick={onExportBackup} />
          <SettingsRow as="label" icon={<Upload size={20} />} title="Importar backup" caption="Substitui os dados atuais" trailing={chevron}>
            <input type="file" accept="application/json,.json" hidden onChange={handleFileImport} />
          </SettingsRow>
          {isDemoMode && (
            <SettingsRow icon={<RotateCcw size={20} />} title="Restaurar dados de demonstração" trailing={chevron} onClick={onResetDemo} />
          )}
        </div>
      </section>

      <section className="settings-section">
        <h3 className="section-title">Sobre</h3>
        <div className="settings-group">
          {installSlot}
          <SettingsRow
            as="div"
            icon={<Info size={20} />}
            title={`List Store ${APP_VERSION}`}
            caption="Protótipo gratuito. Funciona sem internet."
          />
        </div>
      </section>
    </div>
  );
}
