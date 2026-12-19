import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { PRESET_LISTS } from '../data/presets.js';

export default function PresetModal({ activeProfileName, onImportPreset, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={19} />
            Listas Iniciais Sugeridas
          </h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Escolha um modelo para preencher o perfil <strong>{activeProfileName}</strong> rapidamente. Itens com o mesmo nome não serão duplicados.
        </p>

        <div className="form-grid">
          {PRESET_LISTS.map((preset) => (
            <div key={preset.id} className="card" style={{ background: 'var(--bg-app)' }}>
              <div className="card-title-row">
                <strong>{preset.title}</strong>
                <span className="badge badge-profile">{preset.items.length} itens</span>
              </div>
              <p style={{ margin: '6px 0 12px', fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                {preset.description}
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onImportPreset(preset)}
              >
                Importar para {activeProfileName}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
