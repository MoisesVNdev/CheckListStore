/**
 * Divisão de gastos de um evento.
 * Valores em centavos por dentro, para não acumular erro de arredondamento.
 */
const toCents = (v) => Math.round((Number(v) || 0) * 100);
const fromCents = (c) => c / 100;

export function computeSplit({ participants = [], expenses = [] }) {
  const ids = participants.map((p) => p.id);
  const idSet = new Set(ids);
  const paid = Object.fromEntries(ids.map((id) => [id, 0]));
  const owed = Object.fromEntries(ids.map((id) => [id, 0]));
  let total = 0;
  let assigned = 0;
  let pendingCount = 0;
  let pendingTotal = 0;

  for (const e of expenses) {
    const cents = toCents(e.amount);
    if (cents <= 0) continue;
    total += cents;
    if (!e.paidBy || !idSet.has(e.paidBy)) {
      pendingCount += 1;
      pendingTotal += cents;
      continue;
    }
    const sharers = Array.isArray(e.sharedWith) && e.sharedWith.length ? e.sharedWith.filter((id) => idSet.has(id)) : ids;
    if (sharers.length === 0) continue;
    assigned += cents;
    paid[e.paidBy] += cents;
    // divide em centavos inteiros: os primeiros recebem o centavo que sobra
    const base = Math.floor(cents / sharers.length);
    let rest = cents - base * sharers.length;
    for (const id of sharers) {
      owed[id] += base + (rest > 0 ? 1 : 0);
      if (rest > 0) rest -= 1;
    }
  }

  const balances = participants.map((p) => ({
    id: p.id,
    name: p.name,
    paid: fromCents(paid[p.id]),
    owed: fromCents(owed[p.id]),
    balance: fromCents(paid[p.id] - owed[p.id]), // + recebe, − paga
  }));

  // Menor número de pagamentos: o maior devedor paga o maior credor.
  const debtors = balances.map((b) => ({ ...b, c: toCents(b.balance) })).filter((b) => b.c < 0).sort((a, b) => a.c - b.c);
  const creditors = balances.map((b) => ({ ...b, c: toCents(b.balance) })).filter((b) => b.c > 0).sort((a, b) => b.c - a.c);
  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(-debtors[i].c, creditors[j].c);
    if (pay > 0) transfers.push({ from: debtors[i].id, fromName: debtors[i].name, to: creditors[j].id, toName: creditors[j].name, amount: fromCents(pay) });
    debtors[i].c += pay;
    creditors[j].c -= pay;
    if (debtors[i].c === 0) i += 1;
    if (creditors[j].c === 0) j += 1;
  }

  return {
    total: fromCents(total),
    assigned: fromCents(assigned),
    perPerson: participants.length ? fromCents(Math.round(assigned / participants.length)) : 0,
    pendingCount,
    pendingTotal: fromCents(pendingTotal),
    balances,
    transfers,
  };
}

const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Texto pronto para colar/enviar no grupo do WhatsApp. */
export function buildSplitMessage({ eventName, split, pixKey = '' }) {
  const lines = [`*Acerto — ${eventName}*`, ''];
  lines.push(`Total: *${brl(split.assigned)}* · cerca de *${brl(split.perPerson)}* por pessoa`);
  if (split.transfers.length === 0) {
    lines.push('', 'Tudo certo, ninguém deve nada.');
  } else {
    lines.push('', '*Quem paga quem:*');
    split.transfers.forEach((t) => lines.push(`• ${t.fromName} paga *${brl(t.amount)}* para ${t.toName}`));
  }
  if (split.pendingCount > 0) {
    lines.push('', `(Faltam ${split.pendingCount} ${split.pendingCount === 1 ? 'gasto' : 'gastos'} sem informar quem pagou, ${brl(split.pendingTotal)})`);
  }
  if (pixKey.trim()) lines.push('', `Pix: ${pixKey.trim()}`);
  lines.push('', '_List Store_');
  return lines.join('\n');
}
