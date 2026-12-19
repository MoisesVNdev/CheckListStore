import React, { useState } from 'react';
import {
  Download,
  Moon,
  Palette,
  Plus,
  Store,
  Sun,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { COLOR_PALETTES } from '../data/themes.js';

export default function SettingsTab({
  profiles,
  stores,
  settings,
  onAddProfile,
  onRenameProfile,
  onDeleteProfile,
  onAddStore,
  onDeleteStore,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  isDemoMode,
  onResetDemo,
}) {
  const [newProfileName, setNewProfileName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeCode, setStoreCode] = useState('');
  const [editingProfileId, setEditingProfileId] = useState(null);
  const [editingProfileName, setEditingProfileName] = useState('');

  function handleCreateProfile(e) {
    e.preventDefault();
    const trimmed = newProfileName.trim();
    if (!trimmed) return;
    onAddProfile(trimmed);
    setNewProfileName('');
  }

  function handleCreateStore(e) {
    e.preventDefault();
    const name = storeName.trim();
    const code = storeCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
    if (!name || code.length < 2) return;
    onAddStore({ name, code });
    setStoreName('');
    setStoreCode('');
  }

  function handleFileImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImportBackup(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Perfis */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="card-title-row">
          <strong style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Users size={17} />
            Perfis de Estoque
          </strong>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {profiles.map((p) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                padding: '6px 10px',
                borderRadius: 10,
                background: 'var(--bg-app)',
              }}
            >
              {editingProfileId === p.id ? (
                <div style={{ display: 'flex', gap: 6, flex: 1 }}>
                  <input
                    type="text"
                    className="input-mini"
                    value={editingProfileName}
                    onChange={(e) => setEditingProfileName(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (editingProfileName.trim()) {
                        onRenameProfile(p.id, editingProfileName.trim());
                      }
                      setEditingProfileId(null);
                    }}
                  >
                    OK
                  </button>
                </div>
              ) : (
                <>
                  <span style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{p.name}</span>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingProfileId(p.id);
                        setEditingProfileName(p.name);
                      }}
                    >
                      Renomear
                    </button>
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        className="btn-icon"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => onDeleteProfile(p.id)}
                        aria-label={`Excluir ${p.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleCreateProfile} style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="input"
            placeholder="Novo perfil (ex: Lanchonete, Trabalho...)"
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
            <Plus size={17} />
          </button>
        </form>
      </div>

      {/* Supermercados e Siglas */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <strong style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Store size={17} />
          Supermercados &amp; Siglas
        </strong>

        {stores.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stores.map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '6px 10px',
                  borderRadius: 10,
                  background: 'var(--bg-app)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span className="badge badge-store">{s.code}</span>
                  <span style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{s.name}</span>
                </div>
                <button
                  type="button"
                  className="btn-icon"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => onDeleteStore(s.id)}
                  aria-label={`Excluir ${s.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleCreateStore} className="form-grid">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input"
              style={{ flex: 1, minWidth: 150 }}
              placeholder="Nome (ex: Atacadão)"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
            />
            <input
              type="text"
              className="input"
              style={{ width: 95, textTransform: 'uppercase' }}
              placeholder="Sigla (AT)"
              maxLength={3}
              value={storeCode}
              onChange={(e) => setStoreCode(e.target.value.toUpperCase())}
            />
            <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
              <Plus size={17} />
            </button>
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Use siglas de 2 a 3 letras (ex: AT para Atacadão, AS para Assaí).
          </span>
        </form>
      </div>

      {/* Regras de Compra */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <strong>Preferências de Compra</strong>

        <div className="field">
          <label>Preço exibido na lista de compras</label>
          <select
            className="select"
            value={settings.priceRefMode}
            onChange={(e) => onUpdateSettings({ priceRefMode: e.target.value })}
          >
            <option value="last">Último preço pago</option>
            <option value="lowest">Menor preço já registrado</option>
          </select>
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            cursor: 'pointer',
            padding: '8px 10px',
            borderRadius: 10,
            background: 'var(--bg-app)',
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Lista de compras unificada</div>
            <div style={{ fontSize: '0.77rem', color: 'var(--text-secondary)' }}>
              Junta todos os perfis na aba Compras, mantendo os estoques separados ao finalizar.
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(settings.unifiedShoppingList)}
            onChange={(e) => onUpdateSettings({ unifiedShoppingList: e.target.checked })}
            style={{ width: 22, height: 22, accentColor: 'var(--accent)', flexShrink: 0 }}
          />
        </label>
      </div>

      {/* Aparência 60-30-10 */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <strong style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Palette size={17} />
          Aparência &amp; Cores (60-30-10)
        </strong>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${settings.themeMode === 'light' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onUpdateSettings({ themeMode: 'light' })}
          >
            <Sun size={16} />
            Modo Claro
          </button>
          <button
            type="button"
            className={`btn btn-sm ${settings.themeMode === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => onUpdateSettings({ themeMode: 'dark' })}
          >
            <Moon size={16} />
            Modo Escuro
          </button>
        </div>

        <div className="palette-grid">
          {COLOR_PALETTES.map((pal) => (
            <button
              key={pal.id}
              type="button"
              className={`palette-card ${settings.paletteId === pal.id ? 'active' : ''}`}
              onClick={() => onUpdateSettings({ paletteId: pal.id })}
            >
              <span className="palette-swatch" style={{ background: pal.swatch }} />
              <span>{pal.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Backup JSON */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <strong>Backup dos Dados (Offline)</strong>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Seus dados ficam salvos no aparelho. Exporte um arquivo .json para guardar ou transferir para outro celular.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExportBackup}>
            <Download size={16} />
            Exportar Backup
          </button>
          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={16} />
            Importar Backup
            <input
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleFileImport}
            />
          </label>
          {isDemoMode && (
            <button type="button" className="btn btn-danger btn-sm" onClick={onResetDemo}>
              Resetar Dados Demo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
