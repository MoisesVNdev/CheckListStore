import React, { useState } from 'react';
import { CalendarDays, PartyPopper, Trash2, Users, Wallet } from 'lucide-react';
import { formatCurrency, formatEventDate, isPastEvent } from '../utils/format.js';

/** Resumo do evento no topo da lista de compras, com atalhos para dividir e excluir. */
export default function EventCard({ profile, spent, onOpenSplit, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const ev = profile.event;
  const past = isPastEvent(ev.date);
  const people = ev.people || ev.participants.length;

  return (
    <section className={`event-card ${past ? 'past' : ''}`} aria-label={`Evento ${profile.name}`}>
      <div className="event-card-head">
        <span className="event-card-icon"><PartyPopper size={20} /></span>
        <div className="row-text">
          <span className="row-title">{profile.name}</span>
          <span className="row-caption">
            <CalendarDays size={14} /> {formatEventDate(ev.date)}
            {people ? <> · <Users size={14} /> {people} {people === 1 ? 'pessoa' : 'pessoas'}</> : null}
            {spent > 0 ? <> · {formatCurrency(spent)}</> : null}
          </span>
        </div>
      </div>
      {past && !confirming && <p className="event-card-note">Esse evento já passou. Faça o acerto e exclua para limpar a lista.</p>}
      <div className="event-card-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={onOpenSplit}>
          <Wallet size={16} />
          Dividir gastos
        </button>
        {confirming ? (
          <button type="button" className="btn btn-danger-solid btn-sm" onClick={onDelete}>
            <Trash2 size={16} />
            Confirmar: apagar evento
          </button>
        ) : (
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirming(true)}>
            <Trash2 size={16} />
            Excluir evento
          </button>
        )}
      </div>
    </section>
  );
}
