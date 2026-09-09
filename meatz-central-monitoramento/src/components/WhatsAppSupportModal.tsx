import React, { useState } from 'react';
import { X, MessageSquare, Phone, Send, ExternalLink, Store, Copy, Check } from 'lucide-react';
import { StoreUnit, SystemAlert } from '../types';

interface WhatsAppSupportModalProps {
  darkMode: boolean;
  isOpen: boolean;
  onClose: () => void;
  units: StoreUnit[];
  prefilledAlert?: SystemAlert | null;
  defaultPhone: string;
}

export const WhatsAppSupportModal: React.FC<WhatsAppSupportModalProps> = ({
  darkMode,
  isOpen,
  onClose,
  units,
  prefilledAlert,
  defaultPhone,
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    prefilledAlert?.unitName ? units.find((u) => prefilledAlert.unitName?.includes(u.name.replace('Meatz ', '')) )?.id || 'all' : 'all'
  );
  const [customMessage, setCustomMessage] = useState<string>(
    prefilledAlert
      ? `🚨 *ALERTA OPERACIONAL MEATZ BURGER*\n*Sistema:* ${prefilledAlert.systemName}\n*Unidade:* ${prefilledAlert.unitName || 'Geral'}\n*Status:* ${prefilledAlert.title}\n*Impacto:* ${prefilledAlert.impact}\n*Ação:* ${prefilledAlert.actionRequired}`
      : `Olá equipe de suporte Meatz! Gostaria de verificar uma ocorrência nos sistemas das lojas.`
  );
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const targetUnit = units.find((u) => u.id === selectedUnitId);
  const targetPhone = targetUnit ? targetUnit.phoneWhatsApp : defaultPhone;
  const cleanPhone = targetPhone.replace(/\D/g, '');
  const encodedText = encodeURIComponent(customMessage);
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodedText}`;

  const copyText = () => {
    navigator.clipboard.writeText(customMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs">
      <div
        className={`w-full max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden border ${
          darkMode ? 'bg-[#291215] border-[#471E24] text-amber-50' : 'bg-white border-amber-900/20 text-[#2D1316]'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between bg-emerald-600 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold font-serif">
                Suporte WhatsApp · Meatz Burger
              </h3>
              <p className="text-xs text-emerald-100">
                Canal direto com os supervisores de TI e gerentes das lojas.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-amber-200/60 block mb-1.5 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-[#E67E22]" />
              <span>Destinatário / Unidade Responsável</span>
            </label>
            <select
              value={selectedUnitId}
              onChange={(e) => setSelectedUnitId(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium ${
                darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-stone-50 border-stone-300 text-stone-900'
              }`}
            >
              <option value="all">Plantão Central de Sistemas Meatz ({defaultPhone})</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.city} - {u.phoneWhatsApp})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-amber-200/60">
                Mensagem Formatada de Ocorrência
              </label>
              <button
                type="button"
                onClick={copyText}
                className="text-[11px] font-bold text-stone-700 hover:text-stone-950 dark:hover:text-white flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>
            <textarea
              rows={5}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className={`w-full p-3 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed font-medium ${
                darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-stone-50 border-stone-300 text-stone-900'
              }`}
            />
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-800/30 text-xs text-emerald-950 dark:text-emerald-300 font-medium">
            <strong className="font-bold">Dica de Operação:</strong> Este botão abre diretamente o WhatsApp Web ou aplicativo com o texto preenchido para resposta imediata da equipe da loja.
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between bg-black/[0.02] dark:bg-black/20">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-stone-700 hover:text-stone-950 dark:hover:text-white cursor-pointer"
          >
            Fechar
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Abrir no WhatsApp ({targetPhone})</span>
          </a>
        </div>
      </div>
    </div>
  );
};
