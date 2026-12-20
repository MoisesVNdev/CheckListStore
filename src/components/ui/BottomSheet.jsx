import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Gaveta que sobe de baixo (padrão para todos os modais no celular).
 * - Fecha pelo X, tocando fora ou com Esc.
 * - `footer` fica fixo embaixo, ao alcance do polegar.
 */
// Pilha de gavetas abertas: Esc fecha só a de cima (gaveta sobre gaveta).
const sheetStack = [];

export default function BottomSheet({
  title,
  subtitle,
  icon = null,
  onClose,
  children,
  footer = null,
  size = 'auto', // 'auto' | 'tall'
}) {
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const token = {};
    sheetStack.push(token);
    function onKey(e) {
      if (e.key === 'Escape' && sheetStack[sheetStack.length - 1] === token) closeRef.current?.();
    }
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      const at = sheetStack.indexOf(token);
      if (at >= 0) sheetStack.splice(at, 1);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className={`sheet sheet-${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <header className="sheet-header">
          {icon && <span className="sheet-header-icon">{icon}</span>}
          <div className="sheet-header-text">
            <h2 id={titleId} className="sheet-title">
              {title}
            </h2>
            {subtitle && <p className="sheet-subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </header>
        <div className="sheet-body">{children}</div>
        {footer && <footer className="sheet-footer">{footer}</footer>}
      </div>
    </div>
  );
}
