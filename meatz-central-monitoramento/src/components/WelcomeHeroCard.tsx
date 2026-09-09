import React from 'react';
import { Search, RefreshCw, MessageSquare, AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { MeatzLogo } from './MeatzIcons';

interface WelcomeHeroCardProps {
  darkMode: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onTriggerCheck: () => void;
  isChecking: boolean;
  onOpenWhatsAppModal: () => void;
  onOpenMethodology: () => void;
  totalAlertsCount: number;
}

export const WelcomeHeroCard: React.FC<WelcomeHeroCardProps> = ({
  darkMode,
  searchQuery,
  onSearchChange,
  onTriggerCheck,
  isChecking,
  onOpenWhatsAppModal,
  onOpenMethodology,
  totalAlertsCount,
}) => {
  return (
    <div className="w-full max-w-3xl mx-auto text-center my-4 sm:my-6 px-2">
      {/* Official Meatz Logo */}
      <div className="flex justify-center mb-3">
        <MeatzLogo size={58} className="shadow-md rounded-2xl ring-2 ring-amber-900/10 dark:ring-white/10" />
      </div>

      {/* Editorial Title */}
      <h2
        className={`text-2xl sm:text-3xl font-serif font-black tracking-tight mb-2 ${
          darkMode ? 'text-amber-100' : 'text-[#220B0E]'
        }`}
      >
        Bem-vindo(a) à Central de Monitoramento Meatz!
      </h2>
      <p
        className={`text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed ${
          darkMode ? 'text-amber-200/70' : 'text-[#290E12] font-medium'
        }`}
      >
        Acompanhamento de saúde operacional em tempo real: Saipos, Cardápio Digital, iFood, Delivery Direto e Totens VideoSoft.
      </p>

      {/* Big Search Input matching screenshot */}
      <div className="relative max-w-xl mx-auto mb-6">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-600">
          <Search className="w-4 h-4 text-amber-600" />
        </div>
        <input
          id="search-systems-input"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Digite sua dúvida ou busque por unidade (Savassi, Castelo, Sion...)..."
          className={`w-full pl-11 pr-4 py-3 rounded-2xl text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#E67E22] ${
            darkMode
              ? 'bg-[#2E1316] border border-[#481E23] text-amber-50 placeholder-stone-500'
              : 'bg-[#FFF9F3] border border-amber-900/25 text-[#18080A] font-semibold placeholder-stone-600 focus:bg-white'
          }`}
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs text-stone-600 hover:text-stone-900 font-bold cursor-pointer"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Main Action Banner Card in Burgundy with Orange CTA Button matching screenshot */}
      <div
        className={`rounded-2xl p-6 sm:p-7 shadow-lg border text-white transition-all max-w-xl mx-auto ${
          darkMode
            ? 'bg-[#311316] border-[#4B1E23]'
            : 'bg-[#40191D] border-[#532025]'
        }`}
      >
        <h3 className="font-serif text-lg sm:text-xl font-bold mb-1 tracking-tight text-[#FFF3E6]">
          {totalAlertsCount > 0 ? 'Atenção Operacional Detectada' : 'Todos os Sistemas Validados'}
        </h3>
        <p className="text-xs sm:text-sm text-amber-100/80 mb-5 max-w-md mx-auto">
          {totalAlertsCount > 0
            ? `Detectamos ${totalAlertsCount} pontos de atenção nas lojas Meatz. Acione os gerentes ou execute uma nova varredura.`
            : 'Rotinas automáticas rodando a cada 30 min. Você também pode disparar uma checagem geral agora.'}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            id="btn-hero-verify-all"
            onClick={onTriggerCheck}
            disabled={isChecking}
            className={`w-full sm:w-auto px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
              isChecking
                ? 'bg-amber-700/60 text-white/80 cursor-wait'
                : 'bg-[#E67E22] hover:bg-[#CF6D17] active:scale-95 text-white'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
            {isChecking ? 'Varrendo Sistemas...' : 'Executar Varredura Agora'}
          </button>

          <button
            id="btn-hero-whatsapp"
            onClick={onOpenWhatsAppModal}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm tracking-wide transition-all bg-white/10 hover:bg-white/20 border border-white/20 text-amber-100 flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>Falar no WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
