import React from 'react';
import iconsData from './iconsData.json';

// Ícones 3D: Microsoft Fluent Emoji (MIT) + desenhos próprios. Arquivos em public/icons3d.
const ICON_BASE = `${import.meta.env.BASE_URL}icons3d/`;

export const PRODUCT_ICON_LIST = Object.values(iconsData).map(
  ({ id, label, category, keywords }) => ({
    id,
    label,
    category,
    keywords: Array.isArray(keywords) ? keywords : [],
  })
);

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function getIconsByCategory(categoryId) {
  const effectiveCat = categoryId === 'hortifruti' ? 'verduras' : categoryId;
  const matches = PRODUCT_ICON_LIST.filter((i) => i.category === effectiveCat);
  return matches.length > 0 ? matches : PRODUCT_ICON_LIST;
}

export function scoreIconMatch(icon, query) {
  const q = normalizeText(query);
  if (!q || q.length < 2) return 0;

  const label = normalizeText(icon.label);
  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  let score = 0;

  if (label === q) score += 120;
  else if (label.startsWith(q)) score += 90;
  else if (label.includes(q)) score += 60;

  for (const kw of icon.keywords) {
    const nkw = normalizeText(kw);
    if (nkw === q) score += 110;
    else if (nkw.startsWith(q)) score += 75;
    else if (nkw.includes(q) || q.includes(nkw)) score += 50;
  }

  for (const w of words) {
    if (label.includes(w)) score += 25;
    for (const kw of icon.keywords) {
      const nkw = normalizeText(kw);
      if (nkw === w) score += 45;
      else if (nkw.includes(w)) score += 20;
    }
  }

  return score;
}

export function findBestIconMatch(productName, categoryId) {
  const q = normalizeText(productName);
  if (q.length < 2) return null;

  let best = null;
  let bestScore = 0;
  for (const icon of PRODUCT_ICON_LIST) {
    let s = scoreIconMatch(icon, q);
    if (s > 0 && icon.category === categoryId) {
      s += 15;
    }
    if (s > bestScore) {
      bestScore = s;
      best = icon;
    }
  }
  return bestScore >= 40 ? best : null;
}

export function ProductIcon({ icon = 'basket', customImage = null, size = 38 }) {
  if (customImage) {
    return (
      <img
        src={customImage}
        alt=""
        className="product-icon-img"
        style={{ width: size, height: size }}
      />
    );
  }

  const entry = iconsData[icon] || iconsData.basket;

  return (
    <span
      className="product-icon-wrap"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.26),
        background: 'var(--bg-subtle)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        padding: Math.max(2, Math.round(size * 0.06)),
      }}
      aria-hidden="true"
    >
      <img
        src={`${ICON_BASE}${entry.file}.webp`}
        alt=""
        width={128}
        height={128}
        decoding="async"
        draggable={false}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </span>
  );
}
