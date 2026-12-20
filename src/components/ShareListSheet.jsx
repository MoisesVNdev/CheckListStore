import React, { useState } from 'react';
import { FileText, MessageSquareText, Share2 } from 'lucide-react';
import BottomSheet from './ui/BottomSheet.jsx';
import Segmented from './ui/Segmented.jsx';
import { buildListFile } from '../utils/listFile.js';
import { buildWhatsAppListText } from '../utils/format.js';

/** Escolhe como enviar a lista: mensagem de texto (WhatsApp) ou arquivo que o outro app consegue importar. */
export default function ShareListSheet({ profile, products, stores, textItems, storeMap, profileMap, unified, onNotify, onClose }) {
  const [mode, setMode] = useState('falta');
  const file = buildListFile({ profile, products, stores, mode });

  async function send(payload) {
    try {
      if (navigator.share && (!payload.files || navigator.canShare?.({ files: payload.files }))) {
        await navigator.share(payload);
        onClose();
        return true;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return true;
    }
    return false;
  }

  async function shareText() {
    const text = buildWhatsAppListText({ items: textItems, storeMap, profileMap, unified });
    if (!text) {
      onNotify('Não há itens na lista para enviar.');
      return;
    }
    if (await send({ text })) return;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Lista copiada! É só colar no WhatsApp.');
      onClose();
    } catch {
      onNotify('Não foi possível compartilhar a lista.');
    }
  }

  async function shareFile() {
    if (file.count === 0) {
      onNotify('Não há itens para enviar neste modo.');
      return;
    }
    const f = new File([file.text], file.filename, { type: 'application/json' });
    if (await send({ files: [f], title: `Lista ${profile.name}` })) return;
    // Sem compartilhamento de arquivos (computador, alguns navegadores): baixa o arquivo.
    const url = URL.createObjectURL(f);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Arquivo salvo. Envie-o pelo WhatsApp como documento.');
    onClose();
  }

  return (
    <BottomSheet
      title="Enviar lista"
      subtitle={`Perfil: ${profile.name}`}
      icon={<Share2 size={20} />}
      onClose={onClose}
    >
      <div className="share-options">
        <button type="button" className="share-option" onClick={shareText}>
          <span className="share-option-icon">
            <MessageSquareText size={22} />
          </span>
          <span className="share-option-text">
            <strong>Mensagem de texto</strong>
            <small>Lista com caixinhas, boa para ler e marcar no WhatsApp.</small>
          </span>
        </button>

        <div className="share-file">
          <button type="button" className="share-option" onClick={shareFile} disabled={file.count === 0}>
            <span className="share-option-icon">
              <FileText size={22} />
            </span>
            <span className="share-option-text">
              <strong>Arquivo da lista</strong>
              <small>
                Quem receber abre em Ajustes → Receber lista de arquivo. Não leva preços.
              </small>
            </span>
          </button>
          <Segmented
            label="O que vai no arquivo"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'falta', label: 'Só o que falta' },
              { value: 'tudo', label: 'Todos os produtos' },
            ]}
          />
          <p className="settings-hint">
            {file.count} {file.count === 1 ? 'item' : 'itens'} no arquivo.
          </p>
        </div>
      </div>
    </BottomSheet>
  );
}
