import React, { useMemo } from 'react';
import { Store, MapPin, Building, CheckCircle, AlertTriangle, Layers, Filter, X, Search } from 'lucide-react';
import { StoreUnit, SystemId } from '../types';

interface UnitFilterBarProps {
  darkMode: boolean;
  units: StoreUnit[];
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
  selectedState: string;
  onSelectState: (state: string) => void;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  selectedSystemId?: SystemId | 'all';
  onSelectSystem?: (sysId: SystemId | 'all') => void;
  totalSystemsCount?: number;
  warningSystemsCount?: number;
  compact?: boolean;
}

export const UnitFilterBar: React.FC<UnitFilterBarProps> = ({
  darkMode,
  units,
  selectedUnitId,
  onSelectUnit,
  selectedState,
  onSelectState,
  selectedCity,
  onSelectCity,
  selectedSystemId,
  onSelectSystem,
  totalSystemsCount,
  warningSystemsCount,
  compact = false,
}) => {
  // Extract unique states with counts
  const availableStates = useMemo(() => {
    const map = new Map<string, number>();
    units.forEach((u) => {
      const uf = u.state.toUpperCase();
      map.set(uf, (map.get(uf) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([uf, count]) => ({ uf, count }))
      .sort((a, b) => b.count - a.count || a.uf.localeCompare(b.uf));
  }, [units]);

  // Extract cities filtered by selected state
  const availableCities = useMemo(() => {
    const list = selectedState === 'all'
      ? units
      : units.filter((u) => u.state.toUpperCase() === selectedState.toUpperCase());
    
    const map = new Map<string, number>();
    list.forEach((u) => {
      map.set(u.city, (map.get(u.city) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => a.city.localeCompare(b.city));
  }, [units, selectedState]);

  // Extract stores filtered by selected state & city
  const availableStores = useMemo(() => {
    return units.filter((u) => {
      if (selectedState !== 'all' && u.state.toUpperCase() !== selectedState.toUpperCase()) {
        return false;
      }
      if (selectedCity !== 'all' && u.city !== selectedCity) {
        return false;
      }
      return true;
    });
  }, [units, selectedState, selectedCity]);

  const hasActiveFilter = selectedState !== 'all' || selectedCity !== 'all' || selectedUnitId !== 'all';

  const clearAllFilters = () => {
    onSelectState('all');
    onSelectCity('all');
    onSelectUnit('all');
  };

  return (
    <div
      id="unit-filter-bar"
      className={`rounded-2xl p-3 sm:p-4 mb-6 border shadow-xs transition-colors space-y-3 ${
        darkMode ? 'bg-[#291215] border-[#421A1F]' : 'bg-white/95 border-amber-900/15'
      }`}
    >
      {/* Top Filter Controls: Estado, Cidade, Loja Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-stone-900 dark:text-amber-200/70 shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#E67E22]" />
            <span>Filtros:</span>
          </div>

          {/* Estado (UF) Select */}
          <div className="relative min-w-[130px]">
            <div className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-[#E67E22]">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <select
              id="filter-select-state"
              value={selectedState}
              onChange={(e) => {
                const newState = e.target.value;
                onSelectState(newState);
                onSelectCity('all');
                onSelectUnit('all');
              }}
              className={`w-full pl-8 pr-7 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer appearance-none ${
                selectedState !== 'all'
                  ? 'bg-[#E67E22]/15 border-[#E67E22] text-[#E67E22] font-black'
                  : darkMode
                  ? 'bg-black/30 border-[#421A1F] text-amber-100 hover:bg-black/40'
                  : 'bg-stone-100 border-stone-300 text-stone-900 hover:bg-stone-200'
              }`}
            >
              <option value="all">Estado: Todos ({units.length})</option>
              {availableStates.map((s) => (
                <option key={s.uf} value={s.uf}>
                  {s.uf} ({s.count} {s.count === 1 ? 'loja' : 'lojas'})
                </option>
              ))}
            </select>
          </div>

          {/* Cidade Select */}
          <div className="relative min-w-[150px]">
            <div className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-[#E67E22]">
              <Building className="w-3.5 h-3.5" />
            </div>
            <select
              id="filter-select-city"
              value={selectedCity}
              onChange={(e) => {
                const newCity = e.target.value;
                onSelectCity(newCity);
                onSelectUnit('all');
              }}
              className={`w-full pl-8 pr-7 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer appearance-none ${
                selectedCity !== 'all'
                  ? 'bg-[#E67E22]/15 border-[#E67E22] text-[#E67E22] font-black'
                  : darkMode
                  ? 'bg-black/30 border-[#421A1F] text-amber-100 hover:bg-black/40'
                  : 'bg-stone-100 border-stone-300 text-stone-900 hover:bg-stone-200'
              }`}
            >
              <option value="all">
                {selectedState !== 'all' ? `Cidades em ${selectedState} (${availableCities.length})` : `Cidade: Todas (${availableCities.length})`}
              </option>
              {availableCities.map((c) => (
                <option key={c.city} value={c.city}>
                  {c.city} ({c.count})
                </option>
              ))}
            </select>
          </div>

          {/* Loja Select */}
          <div className="relative min-w-[190px]">
            <div className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-[#E67E22]">
              <Store className="w-3.5 h-3.5" />
            </div>
            <select
              id="filter-select-store"
              value={selectedUnitId}
              onChange={(e) => onSelectUnit(e.target.value)}
              className={`w-full pl-8 pr-7 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer appearance-none ${
                selectedUnitId !== 'all'
                  ? 'bg-[#E67E22] text-white border-[#E67E22] font-black'
                  : darkMode
                  ? 'bg-black/30 border-[#421A1F] text-amber-100 hover:bg-black/40'
                  : 'bg-stone-100 border-stone-300 text-stone-900 hover:bg-stone-200'
              }`}
            >
              <option value="all">Loja: Todas as Unidades ({availableStores.length})</option>
              {availableStores.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.city} - {u.state})
                </option>
              ))}
            </select>
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilter && (
            <button
              id="btn-clear-store-filters"
              type="button"
              onClick={clearAllFilters}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-all flex items-center gap-1 cursor-pointer shrink-0"
              title="Limpar todos os filtros de loja"
            >
              <X className="w-3 h-3" />
              <span>Limpar Filtros</span>
            </button>
          )}
        </div>

        {/* Systems summary badge if available */}
        {typeof totalSystemsCount === 'number' && (
          <div className="flex items-center gap-3 shrink-0 text-xs">
            <div className="flex items-center gap-1.5 text-stone-900 dark:text-amber-200/80 font-bold">
              <Layers className="w-3.5 h-3.5 text-[#E67E22]" />
              <span>
                <strong className="text-stone-950 dark:text-white font-black">{totalSystemsCount}</strong> sistemas
              </span>
            </div>

            {typeof warningSystemsCount === 'number' && (
              <div className="flex items-center gap-1.5">
                {warningSystemsCount > 0 ? (
                  <span className="flex items-center gap-1 text-amber-950 dark:text-amber-400 font-black bg-amber-500/20 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[11px]">
                    <AlertTriangle className="w-3 h-3" />
                    {warningSystemsCount} atenção
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-emerald-950 dark:text-emerald-400 font-black bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[11px]">
                    <CheckCircle className="w-3 h-3" />
                    100% Estável
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Pills for Filtered Stores */}
      {!compact && (
        <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => onSelectUnit('all')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedUnitId === 'all'
                ? 'bg-[#E67E22] text-white shadow-xs'
                : 'bg-stone-100 hover:bg-stone-200 dark:bg-white/10 dark:hover:bg-white/15 text-stone-900 dark:text-amber-100 border border-stone-300 dark:border-transparent'
            }`}
          >
            Todas ({availableStores.length})
          </button>

          {availableStores.map((unit) => {
            const isSelected = selectedUnitId === unit.id;
            return (
              <button
                key={unit.id}
                onClick={() => onSelectUnit(unit.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                  isSelected
                    ? 'bg-[#E67E22] text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 dark:bg-white/10 dark:hover:bg-white/15 text-stone-900 dark:text-amber-200/80 border border-stone-300 dark:border-transparent'
                }`}
              >
                <span>{unit.name.replace('Meatz Burger - ', '').replace('Meatz ', '')}</span>
                <span className={`text-[10px] font-mono px-1 rounded ${
                  isSelected ? 'bg-black/20 text-white' : 'bg-black/5 dark:bg-white/10 text-stone-700 dark:text-amber-200/60'
                }`}>
                  {unit.state}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
