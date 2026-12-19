import React from 'react';
import { MoreVertical, PlusSquare, Share, Smartphone } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';

/** Passo a passo para instalar o app na tela inicial (principalmente iPhone). */
export default function InstallSheet({ ios, canPromptInstall, onPromptInstall, onClose }) {
  return (
    <BottomSheet
      title="Instalar o List Store"
      subtitle="Fica na tela inicial como um app e funciona sem internet."
      icon={<Smartphone size={20} />}
      onClose={onClose}
      footer={
        canPromptInstall ? (
          <button type="button" className="btn btn-primary btn-lg" onClick={onPromptInstall}>
            Instalar agora
          </button>
        ) : (
          <button type="button" className="btn btn-secondary btn-lg" onClick={onClose}>
            Entendi
          </button>
        )
      }
    >
      {ios ? (
        <ol className="steps">
          <li>
            <span className="step-num">1</span>
            <span>
              Abra este site no <strong>Safari</strong>.
            </span>
          </li>
          <li>
            <span className="step-num">2</span>
            <span>
              Toque em <strong>Compartilhar</strong> <Share size={16} className="inline-icon" /> na barra do Safari.
            </span>
          </li>
          <li>
            <span className="step-num">3</span>
            <span>
              Escolha <strong>Adicionar à Tela de Início</strong> <PlusSquare size={16} className="inline-icon" />.
            </span>
          </li>
        </ol>
      ) : (
        <ol className="steps">
          <li>
            <span className="step-num">1</span>
            <span>
              {canPromptInstall ? (
                <>
                  Toque em <strong>Instalar agora</strong> aqui embaixo.
                </>
              ) : (
                <>
                  No Chrome, toque no menu <MoreVertical size={16} className="inline-icon" /> no canto da tela.
                </>
              )}
            </span>
          </li>
          {!canPromptInstall && (
            <li>
              <span className="step-num">2</span>
              <span>
                Escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.
              </span>
            </li>
          )}
        </ol>
      )}
      <p className="muted-text">Seus dados continuam guardados só neste aparelho.</p>
    </BottomSheet>
  );
}
