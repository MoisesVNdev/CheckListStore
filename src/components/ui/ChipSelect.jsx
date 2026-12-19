import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Grupo de chips de escolha única (unidade, mercado, categoria...).
 * Com wrap={false} vira uma faixa que rola para o lado: as bordas esmaecem e
 * aparece uma seta quando há mais chips escondidos, para ninguém achar que acabou.
 */
export default function ChipSelect({ options, value, onChange, label, wrap = true }) {
  const scrollRef = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const updateEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft < max - 4 });
  }, []);

  useEffect(() => {
    if (wrap) return undefined;
    updateEdges();
    const el = scrollRef.current;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateEdges) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', updateEdges);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateEdges);
    };
  }, [wrap, updateEdges, options.length]);

  // Mantém o chip escolhido visível (ex.: quando a lista avança sozinha de categoria).
  useEffect(() => {
    if (wrap) return;
    const el = scrollRef.current;
    const active = el?.querySelector('.chip.active');
    if (!el || !active) return;
    const left = active.offsetLeft - el.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < el.scrollLeft || right > el.scrollLeft + el.clientWidth) {
      el.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
    }
  }, [wrap, value]);

  function scrollBy(dir) {
    const el = scrollRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' });
  }

  const chips = options.map((opt) => (
    <button
      key={opt.value}
      type="button"
      role="radio"
      aria-checked={value === opt.value}
      className={`chip ${value === opt.value ? 'active' : ''}`}
      onClick={() => onChange(opt.value)}
    >
      {opt.dot && <span className="chip-dot" style={{ background: opt.dot }} />}
      {opt.label}
    </button>
  ));

  if (wrap) {
    return (
      <div className="chip-select wrap" role="radiogroup" aria-label={label}>
        {chips}
      </div>
    );
  }

  return (
    <div className={`chip-scroll ${edges.left ? 'more-left' : ''} ${edges.right ? 'more-right' : ''}`}>
      <div ref={scrollRef} className="chip-select scroll" role="radiogroup" aria-label={label} onScroll={updateEdges}>
        {chips}
      </div>
      {edges.left && (
        <button type="button" className="chip-arrow left" onClick={() => scrollBy(-1)} aria-label="Ver categorias anteriores" tabIndex={-1}>
          <ChevronLeft size={18} />
        </button>
      )}
      {edges.right && (
        <button type="button" className="chip-arrow right" onClick={() => scrollBy(1)} aria-label="Ver mais categorias" tabIndex={-1}>
          <ChevronRight size={18} />
        </button>
      )}
    </div>
  );
}
