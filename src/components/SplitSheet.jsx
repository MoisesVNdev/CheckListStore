import React, { useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, Plus, Send, Trash2, Wallet, X } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import ChipSelect from './ui/ChipSelect.jsx';
import { buildSplitMessage, computeSplit } from '../utils/split.js';
import { formatCurrency, parseDecimal } from '../utils/format.js';
import { createId } from '../utils/storage.js';

/** Divisão dos gastos do evento: quem pagou o quê e quem acerta com quem. */
export default function SplitSheet({ profile, onChange, onNotify, onClose }) {
  const event = profile.event;
  const { participants, expenses, pixKey = '' } = event;
  const [personName, setPersonName] = useState('');
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('');
  const [openId, setOpenId] = useState(null);

  const split = useMemo(() => computeSplit({ participants, expenses }), [participants, expenses]);
  const nameOf = (id) => participants.find((p) => p.id === id)?.name;
  const patch = (next) => onChange({ ...event, ...next });

  function addPerson(e) {
    e.preventDefault();
    const name = personName.trim();
    if (!name) return;
    if (participants.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      onNotify('Essa pessoa já está na lista.');
      return;
    }
    patch({ participants: [...participants, { id: createId('pes'), name }] });
    setPersonName('');
  }

  function removePerson(id) {
    patch({
      participants: participants.filter((p) => p.id !== id),
      expenses: expenses.map((x) => ({
        ...x,
        paidBy: x.paidBy === id ? null : x.paidBy,
        sharedWith: Array.isArray(x.sharedWith) ? x.sharedWith.filter((s) => s !== id) : x.sharedWith,
      })),
    });
  }

  function addExpense(e) {
    e.preventDefault();
    const value = parseDecimal(amount);
    if (!desc.trim() || value <= 0) return;
    patch({
      expenses: [
        ...expenses,
        { id: createId('gas'), desc: desc.trim(), amount: value, paidBy: payer || null, sharedWith: null, date: new Date().toISOString() },
      ],
    });
    setDesc('');
    setAmount('');
  }

  const updateExpense = (id, fields) => patch({ expenses: expenses.map((x) => (x.id === id ? { ...x, ...fields } : x)) });
  const removeExpense = (id) => patch({ expenses: expenses.filter((x) => x.id !== id) });

  function toggleShare(expense, personId) {
    const current = Array.isArray(expense.sharedWith) && expense.sharedWith.length ? expense.sharedWith : participants.map((p) => p.id);
    const next = current.includes(personId) ? current.filter((s) => s !== personId) : [...current, personId];
    if (next.length === 0) return;
    updateExpense(expense.id, { sharedWith: next.length === participants.length ? null : next });
  }

  async function sendSettlement() {
    const text = buildSplitMessage({ eventName: profile.name, split, pixKey });
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Acerto copiado! É só colar no grupo do WhatsApp.');
    } catch {
      onNotify('Não foi possível compartilhar o acerto.');
    }
  }

  const canSplit = participants.length >= 2 && split.assigned > 0;

  return (
    <BottomSheet
      title="Dividir os gastos"
      subtitle={profile.name}
      icon={<Wallet size={20} />}
      size="tall"
      onClose={onClose}
      footer={
        <button type="button" className="btn btn-primary btn-block" onClick={sendSettlement} disabled={!canSplit}>
          <Send size={18} />
          Enviar acerto no WhatsApp
        </button>
      }
    >
      <section className="split-section">
        <h3 className="section-title">Pessoas ({participants.length})</h3>
        {participants.length > 0 && (
          <ul className="people-list">
            {participants.map((p) => (
              <li key={p.id} className="person-chip">
                <span>{p.name}</span>
                <button type="button" className="icon-btn" aria-label={`Remover ${p.name}`} onClick={() => removePerson(p.id)}>
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="inline-form" onSubmit={addPerson}>
          <input
            className="input"
            placeholder="Nome de quem vai dividir"
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            enterKeyHint="done"
            aria-label="Nome da pessoa"
          />
          <button type="submit" className="btn btn-secondary" disabled={!personName.trim()}>
            <Plus size={18} />
            Adicionar
          </button>
        </form>
      </section>

      <section className="split-section">
        <h3 className="section-title">Gastos</h3>
        {expenses.length === 0 && (
          <p className="muted-text">As compras finalizadas neste evento entram aqui sozinhas. Você também pode anotar um gasto abaixo.</p>
        )}
        <ul className="row-list">
          {expenses.map((x) => {
            const open = openId === x.id;
            const payerName = nameOf(x.paidBy);
            return (
              <li key={x.id} className={`row-item ${open ? 'selected' : ''}`}>
                <button type="button" className="row-button" onClick={() => setOpenId(open ? null : x.id)} aria-expanded={open}>
                  <span className="row-text">
                    <span className="row-title">{x.desc}</span>
                    <span className={`row-caption ${payerName ? '' : 'warn'}`}>
                      {payerName ? `Pago por ${payerName}` : 'Quem pagou?'}
                      {Array.isArray(x.sharedWith) && x.sharedWith.length ? ` · ${x.sharedWith.length} pessoas` : ''}
                    </span>
                  </span>
                  <strong className="tabular">{formatCurrency(x.amount)}</strong>
                  {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {open && (
                  <div className="expense-detail">
                    <span className="field-label">Quem pagou</span>
                    {participants.length === 0 ? (
                      <p className="muted-text">Adicione as pessoas primeiro.</p>
                    ) : (
                      <ChipSelect
                        label="Quem pagou"
                        value={x.paidBy || ''}
                        onChange={(v) => updateExpense(x.id, { paidBy: v })}
                        options={participants.map((p) => ({ value: p.id, label: p.name }))}
                      />
                    )}
                    {participants.length > 1 && (
                      <>
                        <span className="field-label spaced">Dividir entre</span>
                        <div className="chip-select wrap" role="group" aria-label="Dividir entre">
                          {participants.map((p) => {
                            const on = !Array.isArray(x.sharedWith) || x.sharedWith.length === 0 || x.sharedWith.includes(p.id);
                            return (
                              <button key={p.id} type="button" className={`chip ${on ? 'active' : ''}`} aria-pressed={on} onClick={() => toggleShare(x, p.id)}>
                                {p.name}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => removeExpense(x.id)}>
                      <Trash2 size={16} />
                      Excluir gasto
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <form className="expense-form" onSubmit={addExpense}>
          <input className="input" placeholder="Gasto (ex.: Carvão)" value={desc} onChange={(e) => setDesc(e.target.value)} aria-label="Descrição do gasto" />
          <input
            className="input money-input"
            placeholder="Valor"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ''))}
            aria-label="Valor do gasto"
          />
          {participants.length > 0 && (
            <ChipSelect
              label="Quem pagou"
              value={payer}
              onChange={(v) => setPayer(v === payer ? '' : v)}
              options={participants.map((p) => ({ value: p.id, label: p.name }))}
            />
          )}
          <button type="submit" className="btn btn-secondary btn-block" disabled={!desc.trim() || parseDecimal(amount) <= 0}>
            <Plus size={18} />
            Anotar gasto
          </button>
        </form>
      </section>

      <section className="split-section">
        <h3 className="section-title">Acerto</h3>
        {!canSplit ? (
          <p className="muted-text">Adicione ao menos 2 pessoas e um gasto com quem pagou para ver o acerto.</p>
        ) : (
          <>
            <div className="split-summary">
              <div>
                <span className="muted-text">Total</span>
                <strong className="tabular">{formatCurrency(split.assigned)}</strong>
              </div>
              <div>
                <span className="muted-text">Por pessoa</span>
                <strong className="tabular">{formatCurrency(split.perPerson)}</strong>
              </div>
            </div>
            {split.transfers.length === 0 ? (
              <p className="muted-text">Tudo certo, ninguém deve nada.</p>
            ) : (
              <ul className="transfer-list">
                {split.transfers.map((t) => (
                  <li key={`${t.from}-${t.to}`}>
                    <strong>{t.fromName}</strong> paga <strong className="tabular">{formatCurrency(t.amount)}</strong> para <strong>{t.toName}</strong>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {split.pendingCount > 0 && (
          <div className="alert-banner" role="status">
            <AlertTriangle size={18} />
            <span>
              {split.pendingCount} {split.pendingCount === 1 ? 'gasto' : 'gastos'} ({formatCurrency(split.pendingTotal)}) sem informar quem pagou. Toque no gasto para escolher.
            </span>
          </div>
        )}
        <label className="field-label" htmlFor="pix-key">Chave Pix (opcional)</label>
        <input
          id="pix-key"
          className="input"
          placeholder="Vai junto na mensagem do WhatsApp"
          value={pixKey}
          onChange={(e) => patch({ pixKey: e.target.value })}
          autoComplete="off"
        />
        <p className="field-hint">A chave fica só neste aparelho e só vai na mensagem que você enviar.</p>
      </section>
    </BottomSheet>
  );
}
