import React, { useState, useMemo } from 'react';
import { Calendar, Filter, RotateCcw, Search, SlidersHorizontal, ChevronDown } from 'lucide-react';
import {
  FilterState,
  ALLOWED_TANKS,
  ALLOWED_SUPERVISORS,
  ALLOWED_KOTAKAN_SIZES,
  ALLOWED_CATEGORIES,
  getRecentWeekDates
} from '../utils/bunkeringData';
import { CalendarTablePicker } from './CalendarTablePicker';

interface FilterBarProps {
  filter: FilterState;
  onFilterChange: (newFilter: FilterState) => void;
  availableDates: string[];
  allPTs: string[];
  activeFilteredCount: number;
  totalCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filter,
  onFilterChange,
  availableDates,
  allPTs,
  activeFilteredCount,
  totalCount,
}) => {
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Only show the last 1 week (7 calendar days) as quick-select date chips
  const recentWeekDates = useMemo(
    () => getRecentWeekDates(availableDates, 7),
    [availableDates]
  );

  const handleDateChipClick = (dateStr: string) => {
    if (filter.startDate === dateStr && filter.endDate === dateStr) {
      // Toggle off to show all
      onFilterChange({ ...filter, startDate: '', endDate: '' });
    } else {
      onFilterChange({ ...filter, startDate: dateStr, endDate: dateStr });
    }
  };

  const handleResetFilters = () => {
    onFilterChange({
      startDate: '',
      endDate: '',
      selectedPT: 'ALL',
      selectedPengawas: 'ALL',
      selectedTangki: 'ALL',
      selectedKeterangan: 'ALL',
      selectedKotakan: 'ALL',
      searchQuery: ''
    });
  };

  const activeDropdownCount = [
    filter.selectedPT !== 'ALL',
    filter.selectedPengawas !== 'ALL',
    filter.selectedTangki !== 'ALL',
    filter.selectedKeterangan !== 'ALL',
    filter.selectedKotakan !== 'ALL',
  ].filter(Boolean).length;

  const hasActiveFilters =
    filter.startDate !== '' ||
    filter.endDate !== '' ||
    activeDropdownCount > 0 ||
    filter.searchQuery.trim() !== '';

  return (
    <div className="relative z-30 bg-slate-900 rounded-2xl border border-slate-800 p-3.5 sm:p-4 shadow-xl mb-5 sm:mb-6">
      <div className="flex flex-col gap-3 sm:gap-4">
        {/* Row 1: Date Quick Chips (Last 7 Days) & Interactive Calendar Table Picker */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3 pb-3 border-b border-slate-800/80">
          {/* Header Row on Mobile (Label + Calendar Button) */}
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>7 Hari Terakhir</span>
            </span>
            <CalendarTablePicker
              startDate={filter.startDate}
              endDate={filter.endDate}
              availableDates={availableDates}
              onApply={(start, end) => {
                onFilterChange({ ...filter, startDate: start, endDate: end });
              }}
              onClear={() => {
                onFilterChange({ ...filter, startDate: '', endDate: '' });
              }}
            />
          </div>

          {/* Date Chips: Last 1 week only (horizontal scroll on mobile, single neat row on desktop) */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 sm:flex-wrap sm:overflow-visible -mx-0.5 px-0.5">
            <span className="hidden lg:flex text-xs font-semibold text-slate-400 uppercase tracking-wider items-center gap-1.5 mr-1 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>7 Hari Terakhir:</span>
            </span>
            <button
              onClick={() => onFilterChange({ ...filter, startDate: '', endDate: '' })}
              className={`min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                !filter.startDate && !filter.endDate
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              Semua Tanggal
            </button>
            {recentWeekDates.map(date => {
              const isSelected = filter.startDate === date && filter.endDate === date;
              return (
                <button
                  key={date}
                  onClick={() => handleDateChipClick(date)}
                  className={`min-h-[36px] sm:min-h-0 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 font-bold ring-2 ring-amber-400'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {date}
                </button>
              );
            })}
          </div>

          {/* Desktop Calendar Table Picker */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <CalendarTablePicker
              startDate={filter.startDate}
              endDate={filter.endDate}
              availableDates={availableDates}
              onApply={(start, end) => {
                onFilterChange({ ...filter, startDate: start, endDate: end });
              }}
              onClear={() => {
                onFilterChange({ ...filter, startDate: '', endDate: '' });
              }}
            />
          </div>
        </div>

        {/* Mobile Compact Search + Collapsible Filter Trigger */}
        <div className="flex items-center gap-2 sm:hidden">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={filter.searchQuery}
              onChange={e => onFilterChange({ ...filter, searchQuery: e.target.value })}
              placeholder="Cari No. DN, PT, Kapal..."
              className="w-full min-h-[42px] bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder-slate-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowMobileFilters(prev => !prev)}
            className={`min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              showMobileFilters || activeDropdownCount > 0
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filter</span>
            {activeDropdownCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 tabular-nums leading-none">
                {activeDropdownCount}
              </span>
            )}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Row 2: Dropdowns & Search (Collapsible on mobile, always visible on sm+) */}
        <div className={`${showMobileFilters ? 'grid' : 'hidden'} sm:grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5`}>
          {/* PT Filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Nama PT</label>
            <select
              value={filter.selectedPT}
              onChange={e => onFilterChange({ ...filter, selectedPT: e.target.value })}
              className="w-full min-h-[40px] sm:min-h-0 bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="ALL">Semua PT ({allPTs.length})</option>
              {allPTs.map(pt => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>

          {/* Pengawas Filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Pengawas</label>
            <select
              value={filter.selectedPengawas}
              onChange={e => onFilterChange({ ...filter, selectedPengawas: e.target.value })}
              className="w-full min-h-[40px] sm:min-h-0 bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="ALL">Semua Pengawas</option>
              {ALLOWED_SUPERVISORS.map(p => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Tangki Filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Tangki</label>
            <select
              value={filter.selectedTangki}
              onChange={e => onFilterChange({ ...filter, selectedTangki: e.target.value })}
              className="w-full min-h-[40px] sm:min-h-0 bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="ALL">Semua Tangki</option>
              {ALLOWED_TANKS.map(t => (
                <option key={t} value={t}>
                  Tangki {t}
                </option>
              ))}
            </select>
          </div>

          {/* Kotakan Filter */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Kotakan</label>
            <select
              value={filter.selectedKotakan}
              onChange={e => onFilterChange({ ...filter, selectedKotakan: e.target.value })}
              className="w-full min-h-[40px] sm:min-h-0 bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="ALL">Semua Kotakan</option>
              {ALLOWED_KOTAKAN_SIZES.map(k => (
                <option key={k} value={k.toString()}>
                  Kotakan {k}
                </option>
              ))}
              <option value="EMPTY">Tanpa Kotakan</option>
            </select>
          </div>

          {/* Keterangan Bunkering */}
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Kategori</label>
            <select
              value={filter.selectedKeterangan}
              onChange={e => onFilterChange({ ...filter, selectedKeterangan: e.target.value })}
              className="w-full min-h-[40px] sm:min-h-0 bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value="ALL">Semua Kategori</option>
              {ALLOWED_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Search Box (Desktop/Tablet only - mobile uses top compact search bar) */}
          <div className="hidden sm:block">
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Pencarian</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
              <input
                type="text"
                value={filter.searchQuery}
                onChange={e => onFilterChange({ ...filter, searchQuery: e.target.value })}
                placeholder="Cari DN, Kapal, dll..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Filter Summary & Reset Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Filter className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Menampilkan: <strong className="text-white">{activeFilteredCount}</strong> /{' '}
              <span className="text-slate-400">{totalCount} transaksi</span>
            </span>
            {hasActiveFilters && (
              <span className="bg-amber-500/10 text-amber-400 text-[10px] px-2 py-0.5 rounded font-medium border border-amber-500/30">
                Filter Aktif
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 text-xs font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
