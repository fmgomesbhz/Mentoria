import React, { useState, useMemo } from 'react';
import {
  Store,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  MapPin,
  Building,
  Phone,
  Power,
  RotateCw,
  Sparkles,
  AlertCircle,
  Sliders,
} from 'lucide-react';
import { StoreUnit } from '../types';

interface StoreManagerTabProps {
  darkMode: boolean;
  units: StoreUnit[];
  onAddStore: (store: Partial<StoreUnit>) => Promise<void> | void;
  onToggleStore: (unitId: string) => Promise<void> | void;
  onDeleteStore?: (unitId: string) => Promise<void> | void;
  onSyncMerchantIds?: () => void;
}

export const StoreManagerTab: React.FC<StoreManagerTabProps> = ({
  darkMode,
  units,
  onAddStore,
  onToggleStore,
  onDeleteStore,
  onSyncMerchantIds,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUf, setFilterUf] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // New store form state
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [newState, setNewState] = useState('MG');
  const [newCity, setNewCity] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Stats
  const activeCount = units.filter((u) => u.active !== false).length;
  const inactiveCount = units.length - activeCount;

  // Filtered stores
  const filteredStores = useMemo(() => {
    return units.filter((store) => {
      if (filterUf !== 'all' && store.state.toUpperCase() !== filterUf.toUpperCase()) {
        return false;
      }
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchName = store.name.toLowerCase().includes(query);
        const matchId = store.id.toLowerCase().includes(query);
        const matchCity = store.city.toLowerCase().includes(query);
        const matchState = store.state.toLowerCase().includes(query);
        return matchName || matchId || matchCity || matchState;
      }
      return true;
    });
  }, [units, filterUf, searchTerm]);

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newId.trim()) {
      setFormError('Informe o ID da Loja (conforme planilha/iFood).');
      return;
    }
    if (!newName.trim()) {
      setFormError('Informe o nome da loja.');
      return;
    }
    if (!newCity.trim()) {
      setFormError('Informe a cidade da loja.');
      return;
    }

    // Check duplicate ID
    if (units.some((u) => u.id === newId.trim())) {
      setFormError(`Já existe uma loja com o ID ${newId.trim()}.`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddStore({
        id: newId.trim(),
        name: newName.trim().startsWith('Meatz') ? newName.trim() : `Meatz Burger - ${newName.trim()}`,
        state: newState.trim().toUpperCase(),
        city: newCity.trim(),
        active: true,
        managerPhone: newPhone.trim() || undefined,
      });

      // Reset form
      setNewId('');
      setNewName('');
      setNewCity('');
      setNewPhone('');
      setShowAddForm(false);
      setActionMessage('Loja cadastrada com sucesso e refletida nos painéis!');
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      setFormError(err.message || 'Erro ao cadastrar loja.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id: string, name: string, currentState: boolean) => {
    try {
      await onToggleStore(id);
      setActionMessage(`Loja "${name}" ${currentState ? 'desativada' : 'ativada'} com sucesso.`);
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Tem certeza que deseja remover a loja "${name}" (ID: ${id})? Esta ação atualizará os painéis e APIs.`)) {
      return;
    }
    if (onDeleteStore) {
      try {
        await onDeleteStore(id);
        setActionMessage(`Loja "${name}" removida com sucesso.`);
        setTimeout(() => setActionMessage(null), 3000);
      } catch (err: any) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-6" id="store-manager-admin-tab">
      {/* Top Banner & Actions */}
      <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#E67E22] text-white shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold font-serif text-stone-950 dark:text-amber-50">
              Gestão de Lojas & Unidades Meatz ({units.length} Lojas Cadastradas)
            </h4>
            <p className="text-xs text-stone-800 dark:text-amber-200/80 mt-0.5 font-medium">
              Ative, desative ou cadastre novas filiais. As alterações refletem em tempo real no Painel de Início, Painel Detalhado e na API do iFood.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="btn-open-add-store"
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3.5 py-2 rounded-xl bg-[#E67E22] hover:bg-[#D35400] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? 'Fechar Formulário' : 'Cadastrar Nova Loja'}</span>
          </button>
        </div>
      </div>

      {/* Action Notification Message */}
      {actionMessage && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-950 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Add New Store Collapsible Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateStore}
          className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-4 ${
            darkMode ? 'bg-black/30 border-[#471E24]' : 'bg-stone-50 border-stone-300'
          }`}
        >
          <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-2">
            <h5 className="text-xs font-black uppercase tracking-wider text-[#E67E22] flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Dados da Nova Unidade</span>
            </h5>
            <span className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
              O ID deve corresponder ao ID no iFood/planilha
            </span>
          </div>

          {formError && (
            <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-950 dark:text-red-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* ID */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                ID da Loja (Planilha/iFood) *
              </label>
              <input
                type="text"
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                placeholder="Ex: 88624 ou 418"
                required
                className={`w-full px-3 py-2 rounded-xl text-xs font-mono border focus:outline-none focus:ring-1 focus:ring-[#E67E22] font-bold ${
                  darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                }`}
              />
            </div>

            {/* Nome */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                Nome da Loja *
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex: Meatz Burger - Savassi"
                required
                className={`w-full px-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-[#E67E22] font-medium ${
                  darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                }`}
              />
            </div>

            {/* Estado UF */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                Estado (UF) *
              </label>
              <select
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-xs font-bold border focus:outline-none focus:ring-1 focus:ring-[#E67E22] cursor-pointer ${
                  darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                }`}
              >
                <option value="MG">MG - Minas Gerais</option>
                <option value="DF">DF - Distrito Federal</option>
                <option value="RJ">RJ - Rio de Janeiro</option>
                <option value="SP">SP - São Paulo</option>
                <option value="CE">CE - Ceará</option>
                <option value="GO">GO - Goiás</option>
                <option value="ES">ES - Espírito Santo</option>
                <option value="PR">PR - Paraná</option>
                <option value="RS">RS - Rio Grande do Sul</option>
                <option value="SC">SC - Santa Catarina</option>
                <option value="BA">BA - Bahia</option>
              </select>
            </div>

            {/* Cidade */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-900 dark:text-amber-100">
                Cidade *
              </label>
              <input
                type="text"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                placeholder="Ex: Belo Horizonte"
                required
                className={`w-full px-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-[#E67E22] font-medium ${
                  darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
                }`}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">
              * A loja será automaticamente inserida nas rotinas de monitoramento dos 5 sistemas.
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-stone-700 hover:text-stone-950 dark:text-stone-300 dark:hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Salvando...' : 'Salvar e Ativar Loja'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Overview Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          className={`p-3.5 rounded-xl border ${
            darkMode ? 'bg-black/20 border-white/5' : 'bg-white border-stone-200'
          }`}
        >
          <div className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">Total de Unidades</div>
          <div className="text-xl font-black font-serif text-stone-950 dark:text-white mt-0.5">
            {units.length}
          </div>
        </div>

        <div
          className={`p-3.5 rounded-xl border ${
            darkMode ? 'bg-black/20 border-white/5' : 'bg-white border-stone-200'
          }`}
        >
          <div className="text-[11px] text-emerald-800 dark:text-emerald-300 font-bold">Unidades Ativas</div>
          <div className="text-xl font-black font-serif text-emerald-700 dark:text-emerald-400 mt-0.5">
            {activeCount}
          </div>
        </div>

        <div
          className={`p-3.5 rounded-xl border ${
            darkMode ? 'bg-black/20 border-white/5' : 'bg-white border-stone-200'
          }`}
        >
          <div className="text-[11px] text-stone-700 dark:text-amber-200/60 font-medium">Unidades Inativas</div>
          <div className="text-xl font-black font-serif text-stone-700 dark:text-stone-300 mt-0.5">
            {inactiveCount}
          </div>
        </div>

        <div
          className={`p-3.5 rounded-xl border ${
            darkMode ? 'bg-black/20 border-white/5' : 'bg-white border-stone-200'
          }`}
        >
          <div className="text-[11px] text-[#E67E22] font-bold">Estados Atendidos</div>
          <div className="text-xl font-black font-serif text-[#E67E22] mt-0.5">
            {new Set(units.map((u) => u.state)).size} UFs
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por ID, nome, cidade ou UF..."
            className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs font-medium border focus:outline-none focus:ring-1 focus:ring-[#E67E22] ${
              darkMode ? 'bg-black/30 border-[#471E24] text-amber-50' : 'bg-white border-stone-300 text-stone-900'
            }`}
          />
        </div>

        {/* State Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setFilterUf('all')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filterUf === 'all'
                ? 'bg-[#E67E22] text-white shadow-xs'
                : 'bg-stone-100 hover:bg-stone-200 dark:bg-white/10 text-stone-900 dark:text-amber-100'
            }`}
          >
            Todas ({units.length})
          </button>
          {['MG', 'DF', 'RJ', 'SP', 'CE', 'GO'].map((uf) => {
            const count = units.filter((u) => u.state.toUpperCase() === uf).length;
            if (count === 0) return null;
            return (
              <button
                key={uf}
                type="button"
                onClick={() => setFilterUf(uf)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  filterUf === uf
                    ? 'bg-[#E67E22] text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 dark:bg-white/10 text-stone-900 dark:text-amber-100'
                }`}
              >
                {uf} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Stores List Table */}
      <div
        className={`rounded-2xl border overflow-hidden ${
          darkMode ? 'bg-black/20 border-[#471E24]' : 'bg-white border-stone-200 shadow-xs'
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className={`border-b font-mono text-[11px] uppercase tracking-wider ${
                  darkMode ? 'border-white/10 bg-black/40 text-amber-200/70' : 'border-stone-200 bg-stone-100 text-stone-700'
                }`}
              >
                <th className="py-3 px-4 font-bold">ID Loja</th>
                <th className="py-3 px-4 font-bold">Nome da Unidade</th>
                <th className="py-3 px-4 font-bold">Cidade / Estado</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
                <th className="py-3 px-4 font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {filteredStores.map((store) => {
                const isActive = store.active !== false;

                return (
                  <tr
                    key={store.id}
                    id={`store-row-${store.id}`}
                    className={`transition-colors ${
                      isActive
                        ? darkMode
                          ? 'hover:bg-white/[0.02]'
                          : 'hover:bg-stone-50'
                        : darkMode
                        ? 'bg-black/40 opacity-60'
                        : 'bg-stone-100/60 opacity-65'
                    }`}
                  >
                    {/* ID */}
                    <td className="py-3 px-4 font-mono font-black text-[#E67E22]">
                      <span className="px-2 py-0.5 rounded bg-[#E67E22]/10 border border-[#E67E22]/20">
                        {store.id}
                      </span>
                    </td>

                    {/* Nome */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-stone-950 dark:text-white">
                        {store.name}
                      </div>
                      <div className="text-[11px] text-stone-600 dark:text-stone-400 font-mono">
                        {store.address || 'Unidade Integrada Meatz'}
                      </div>
                    </td>

                    {/* Cidade e Estado */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 font-medium text-stone-900 dark:text-amber-100">
                        <MapPin className="w-3.5 h-3.5 text-[#E67E22] shrink-0" />
                        <span>{store.city}</span>
                        <span className="font-mono font-bold px-1 rounded bg-black/5 dark:bg-white/10 text-[10px]">
                          {store.state}
                        </span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Ativa</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-stone-300/80 dark:bg-white/10 text-stone-700 dark:text-stone-300 border border-stone-400/30">
                          <Power className="w-3 h-3" />
                          <span>Inativa</span>
                        </span>
                      )}
                    </td>

                    {/* Ações: Ativar/Desativar e Excluir */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          id={`btn-toggle-store-${store.id}`}
                          onClick={() => handleToggle(store.id, store.name, isActive)}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                            isActive
                              ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-300 border-amber-500/30'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-950 dark:text-emerald-300 border-emerald-500/30 font-black'
                          }`}
                          title={isActive ? 'Desativar loja do monitoramento' : 'Ativar loja no monitoramento'}
                        >
                          <Power className="w-3 h-3" />
                          <span>{isActive ? 'Desativar' : 'Ativar'}</span>
                        </button>

                        {onDeleteStore && (
                          <button
                            type="button"
                            id={`btn-delete-store-${store.id}`}
                            onClick={() => handleDelete(store.id, store.name)}
                            className="p-1.5 rounded-xl hover:bg-red-500/20 text-stone-500 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                            title="Remover loja"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredStores.length === 0 && (
          <div className="p-8 text-center text-xs text-stone-600 dark:text-amber-200/60 font-medium">
            Nenhuma loja encontrada para o filtro selecionado.
          </div>
        )}
      </div>

      {/* API Synchronization Footer Note */}
      <div className="p-3.5 rounded-xl bg-black/5 dark:bg-black/20 border border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-stone-900 dark:text-amber-100 font-medium">
          <Sparkles className="w-4 h-4 text-[#E67E22] shrink-0" />
          <span>
            Os Merchant IDs ativos são sincronizados com a aba de Tokens da API do iFood para consultas contínuas.
          </span>
        </div>

        {onSyncMerchantIds && (
          <button
            type="button"
            onClick={onSyncMerchantIds}
            className="px-3 py-1.5 rounded-xl bg-stone-200 hover:bg-stone-300 dark:bg-white/10 dark:hover:bg-white/15 text-stone-900 dark:text-white font-bold transition-colors cursor-pointer shrink-0"
          >
            Sincronizar IDs na API iFood
          </button>
        )}
      </div>
    </div>
  );
};
