import React, { useState } from 'react';
import { Check, Plus, Store, Trash2 } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';

/** Gaveta de mercados: filtrar a lista por mercado e cadastrar novos com sigla. */
export default function StoreSheet({ stores, activeStoreFilter, onSelect, onAdd, onDelete, onClose }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
  const canSave = name.trim() && cleanCode.length >= 2;

  function suggestCode(nextName) {
    const words = nextName.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function submit(e) {
    e.preventDefault();
    if (!canSave) return;
    onAdd({ name: name.trim(), code: cleanCode });
    setName('');
    setCode('');
    setAdding(false);
  }

  const footer = adding ? (
    <form className="store-form" onSubmit={submit}>
      <input
        className="input"
        placeholder="Nome do mercado"
        value={name}
        onChange={(e) => {
          const next = e.target.value;
          const autoCode = !code || code === suggestCode(name);
          setName(next);
          if (autoCode) setCode(suggestCode(next));
        }}
        autoFocus
      />
      <input
        className="input input-code"
        placeholder="Sigla"
        aria-label="Sigla (2 a 3 letras)"
        maxLength={3}
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
      />
      <button type="submit" className="btn btn-primary" disabled={!canSave}>
        Criar
      </button>
    </form>
  ) : (
    <button type="button" className="btn btn-primary btn-block" onClick={() => setAdding(true)}>
      <Plus size={18} />
      Novo mercado
    </button>
  );

  return (
    <BottomSheet
      title="Mercados"
      subtitle="Filtre a lista pelo mercado onde você está."
      icon={<Store size={20} />}
      onClose={onClose}
      footer={footer}
    >
      <ul className="row-list">
        <li className={`row-item ${activeStoreFilter === 'all' ? 'selected' : ''}`}>
          <button
            type="button"
            className="row-button"
            onClick={() => {
              onSelect('all');
              onClose();
            }}
          >
            <span className="store-code all">
              <Store size={16} />
            </span>
            <span className="row-text">
              <span className="row-title">Todos os mercados</span>
              <span className="row-caption">Mostra a lista completa</span>
            </span>
            {activeStoreFilter === 'all' && <Check size={20} className="row-check" />}
          </button>
        </li>

        {stores.map((s) => (
          <li key={s.id} className={`row-item ${activeStoreFilter === s.id ? 'selected' : ''}`}>
            <div className="row-main">
              <button
                type="button"
                className="row-button"
                onClick={() => {
                  onSelect(s.id);
                  onClose();
                }}
              >
                <span className="store-code">{s.code}</span>
                <span className="row-text">
                  <span className="row-title">{s.name}</span>
                </span>
                {activeStoreFilter === s.id && <Check size={20} className="row-check" />}
              </button>
              {editMode &&
                (confirmDeleteId === s.id ? (
                  <button
                    type="button"
                    className="btn btn-danger-solid btn-sm"
                    onClick={() => {
                      onDelete(s.id);
                      setConfirmDeleteId(null);
                    }}
                  >
                    Excluir
                  </button>
                ) : (
                  <button
                    type="button"
                    className="icon-btn danger"
                    aria-label={`Excluir ${s.name}`}
                    onClick={() => setConfirmDeleteId(s.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                ))}
            </div>
          </li>
        ))}
      </ul>

      {stores.length > 0 && (
        <button
          type="button"
          className="btn btn-ghost btn-sm link-btn"
          onClick={() => {
            setEditMode((v) => !v);
            setConfirmDeleteId(null);
          }}
        >
          {editMode ? 'Concluir edição' : 'Editar mercados'}
        </button>
      )}
    </BottomSheet>
  );
}
