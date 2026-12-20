import { blurOnEnter } from '../utils/keyboard.js';
import React, { useState } from 'react';
import { PartyPopper } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import Stepper from './ui/Stepper.jsx';
import { EVENT_PRESETS } from '../data/presets.js';
import { parseDecimal } from '../utils/format.js';

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Cria um perfil de evento temporário (churrasco, festa…) já com a lista pronta, se quiser. */
export default function EventSheet({ onCreate, onClose }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState(todayIso());
  const [people, setPeople] = useState('10');
  const [presetId, setPresetId] = useState('none');

  const count = Math.max(1, Math.round(parseDecimal(people)));
  const ready = name.trim() && date;

  function submit(e) {
    e.preventDefault();
    if (!ready) return;
    onCreate({ name: name.trim(), date, people: count, presetId: presetId === 'none' ? null : presetId });
  }

  return (
    <BottomSheet
      title="Novo evento"
      subtitle="Um perfil temporário. Quando acabar, é só excluir."
      icon={<PartyPopper size={20} />}
      onClose={onClose}
      footer={
        <button type="submit" form="event-form" className="btn btn-primary btn-block" disabled={!ready}>
          Criar evento
        </button>
      }
    >
      <form id="event-form" className="event-form" onSubmit={submit}>
        <div>
          <label className="field-label" htmlFor="event-name">Nome do evento</label>
          <input
            id="event-name"
            className="input"
            placeholder="Ex.: Churrasco de sábado"
            value={name}
            onChange={(e) => setName(e.target.value)}
            enterKeyHint="done"
            onKeyDown={blurOnEnter}
            autoFocus
          />
        </div>
        <div>
          <label className="field-label" htmlFor="event-date">Data</label>
          <input id="event-date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <span className="field-label">Quantas pessoas?</span>
          <Stepper value={people} onChange={setPeople} step={1} min={1} suffix="pessoas" label="Número de pessoas" />
        </div>
        <div>
          <span className="field-label">Lista pronta</span>
          <div className="pick-list" role="radiogroup" aria-label="Lista pronta">
            {[{ id: 'none', title: 'Começar vazia' }, ...EVENT_PRESETS].map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={presetId === p.id}
                className={`pick-row ${presetId === p.id ? 'selected' : ''}`}
                onClick={() => setPresetId(p.id)}
              >
                <span className="pick-row-name">{p.title}</span>
              </button>
            ))}
          </div>
          <p className="field-hint">
            {presetId === 'none'
              ? 'Você adiciona os itens depois, no Estoque.'
              : `${EVENT_PRESETS.find((p) => p.id === presetId)?.description} As quantidades já são calculadas para ${count} ${count === 1 ? 'pessoa' : 'pessoas'}.`}
          </p>
        </div>
      </form>
    </BottomSheet>
  );
}
