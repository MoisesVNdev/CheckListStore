import React from 'react';
import { Sparkles } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import { PRESET_LISTS } from '../data/presets.js';

/** Listas prontas para começar rápido. Itens com o mesmo nome não são duplicados. */
export default function PresetModal({ activeProfileName, onImportPreset, onClose }) {
  return (
    <BottomSheet
      title="Listas prontas"
      subtitle={`Preenche o perfil ${activeProfileName} em um toque. Você ajusta depois.`}
      icon={<Sparkles size={20} />}
      onClose={onClose}
    >
      <ul className="row-list">
        {PRESET_LISTS.map((preset) => (
          <li key={preset.id} className="row-item preset-item">
            <div className="preset-head">
              <strong>{preset.title}</strong>
              <span className="section-count">{preset.items.length} itens</span>
            </div>
            <p className="muted-text">{preset.description}</p>
            <button type="button" className="btn btn-primary btn-block" onClick={() => onImportPreset(preset)}>
              Usar esta lista
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
