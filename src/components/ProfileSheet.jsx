import React, { useState } from 'react';
import { Check, MoreHorizontal, PartyPopper, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { formatEventDate } from '../utils/format.js';
import BottomSheet from './ui/BottomSheet.jsx';

function initials(name) {
  return (
    String(name || '?')
      .trim()
      .split(/\s+/)
      .filter((w) => /^\p{L}/u.test(w) && w.length > 1)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || '?'
  );
}

export function ProfileAvatar({ name, active = false, event = false }) {
  return (
    <span className={`avatar ${active ? 'active' : ''}`}>{event ? <PartyPopper size={18} aria-hidden="true" /> : initials(name)}</span>
  );
}

/** Gaveta de perfis: trocar, criar, renomear e excluir. "Novo perfil" sempre visível. */
export default function ProfileSheet({
  profiles,
  products,
  activeProfileId,
  onSelect,
  onAdd,
  onRename,
  onDelete,
  onNewEvent,
  onClose,
}) {
  const [menuId, setMenuId] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const countByProfile = products.reduce((acc, p) => {
    acc[p.profileId] = (acc[p.profileId] || 0) + 1;
    return acc;
  }, {});

  function submitNew(e) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setNewName('');
    setAdding(false);
    onClose();
  }

  function submitRename(e, id) {
    e.preventDefault();
    if (renameValue.trim()) onRename(id, renameValue.trim());
    setRenamingId(null);
    setMenuId(null);
  }

  const footer = adding ? (
    <form className="inline-form" onSubmit={submitNew}>
      <input
        className="input"
        placeholder="Nome (ex.: Lanchonete, Churrasco…)"
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        enterKeyHint="done"
        autoFocus
      />
      <button type="submit" className="btn btn-primary" disabled={!newName.trim()}>
        Criar
      </button>
    </form>
  ) : (
    <div className="footer-pair">
      <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
        <Plus size={18} />
        Novo perfil
      </button>
      <button type="button" className="btn btn-secondary" onClick={onNewEvent}>
        <PartyPopper size={18} />
        Novo evento
      </button>
    </div>
  );

  return (
    <BottomSheet
      title="Perfis"
      subtitle="Cada perfil tem estoque, lista e histórico próprios."
      icon={<Users size={20} />}
      onClose={onClose}
      footer={footer}
    >
      <ul className="row-list">
        {profiles.map((p) => {
          const isActive = p.id === activeProfileId;
          const count = countByProfile[p.id] || 0;
          const menuOpen = menuId === p.id;

          if (renamingId === p.id) {
            return (
              <li key={p.id} className="row-item editing">
                <form className="inline-form" onSubmit={(e) => submitRename(e, p.id)}>
                  <input
                    className="input"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    aria-label="Novo nome do perfil"
                    enterKeyHint="done"
                    autoFocus
                  />
                  <button type="submit" className="btn btn-primary">
                    Salvar
                  </button>
                </form>
              </li>
            );
          }

          return (
            <li key={p.id} className={`row-item ${isActive ? 'selected' : ''}`}>
              <div className="row-main">
                <button
                  type="button"
                  className="row-button"
                  onClick={() => {
                    onSelect(p.id);
                    onClose();
                  }}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <ProfileAvatar name={p.name} active={isActive} event={p.kind === 'event'} />
                  <span className="row-text">
                    <span className="row-title">{p.name}</span>
                    <span className="row-caption">
                      {p.kind === 'event' ? `Evento · ${formatEventDate(p.event?.date)} · ` : ''}
                      {count} {count === 1 ? 'produto' : 'produtos'}
                    </span>
                  </span>
                  {isActive && <Check size={20} className="row-check" />}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Opções de ${p.name}`}
                  aria-expanded={menuOpen}
                  onClick={() => {
                    setMenuId(menuOpen ? null : p.id);
                    setConfirmDeleteId(null);
                  }}
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>

              {menuOpen && (
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setRenamingId(p.id);
                      setRenameValue(p.name);
                    }}
                  >
                    <Pencil size={16} />
                    Renomear
                  </button>
                  {profiles.length > 1 &&
                    (confirmDeleteId === p.id ? (
                      <button
                        type="button"
                        className="btn btn-danger-solid btn-sm"
                        onClick={() => {
                          onDelete(p.id);
                          setMenuId(null);
                          setConfirmDeleteId(null);
                        }}
                      >
                        <Trash2 size={16} />
                        Confirmar: apagar {count} {count === 1 ? 'produto' : 'produtos'}{p.kind === 'event' ? ' e o acerto' : ''}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmDeleteId(p.id)}
                      >
                        <Trash2 size={16} />
                        {p.kind === 'event' ? 'Excluir evento' : 'Excluir'}
                      </button>
                    ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
