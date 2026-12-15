import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Clock,
  Gauge,
  Fuel,
  FileText,
  Wrench
} from 'lucide-react';
import {
  BunkeringRecord,
  UnitMode,
  DEFAULT_DENSITY,
  convertLiterToTon,
  formatTonase,
  formatLiter,
  formatNumber,
  parseDateToUtcMs,
  normalizeDate
} from '../utils/bunkeringData';

interface DataTableProps {
  records: BunkeringRecord[];
  onEditRecord: (record: BunkeringRecord) => void;
  onDeleteRecord: (id: string) => void;
  onOpenCorrectionModal?: () => void;
  unitMode?: UnitMode;
  density?: number;
}

type SortField = 'tanggal' | 'pt' | 'keluar' | 'masuk' | 'nomorDn' | 'pengawas' | 'kotakan';
type SortOrder = 'asc' | 'desc';

export const DataTable: React.FC<DataTableProps> = ({
  records,
  onEditRecord,
  onDeleteRecord,
  onOpenCorrectionModal,
  unitMode = 'LITER',
  density = DEFAULT_DENSITY
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(15);
  const [sortField, setSortField] = useState<SortField>('tanggal');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'tanggal') {
        const msA = parseDateToUtcMs(a.tanggal);
        const msB = parseDateToUtcMs(b.tanggal);
        if (msA !== null && msB !== null) {
          comparison = msA - msB;
        } else {
          comparison = normalizeDate(a.tanggal).localeCompare(normalizeDate(b.tanggal));
        }
      } else if (sortField === 'pt') {
        comparison = a.pt.localeCompare(b.pt);
      } else if (sortField === 'keluar') {
        comparison = (a.keluar || 0) - (b.keluar || 0);
      } else if (sortField === 'masuk') {
        comparison = (a.masuk || 0) - (b.masuk || 0);
      } else if (sortField === 'nomorDn') {
        comparison = a.nomorDn.localeCompare(b.nomorDn);
      } else if (sortField === 'pengawas') {
        comparison = a.pengawas.localeCompare(b.pengawas);
      } else if (sortField === 'kotakan') {
        comparison = (a.kotakan || 0) - (b.kotakan || 0);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [records, sortField, sortOrder]);

  const totalPages = Math.ceil(sortedRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, currentPage, pageSize]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Table Header Controls */}
      <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/60">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            Data Log Bunkering & Transaksi BBM
          </h2>
          <p className="text-xs text-slate-400">
            Daftar lengkap transaksi aliran masuk/keluar, flow meter, tangki, dan status kotakan
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-stretch sm:self-auto justify-between sm:justify-end">
          {onOpenCorrectionModal && (
            <button
              onClick={onOpenCorrectionModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold transition-colors cursor-pointer shadow-sm"
              title="Buka alat bantu perbaikan dan koreksi salah input"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Alat Koreksi</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">
              Baris:
            </span>
            <select
              value={pageSize}
              onChange={e => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2 py-1 focus:ring-1 focus:ring-amber-500 cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Sort Bar */}
      <div className="px-3.5 py-2.5 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between gap-2 md:hidden">
        <span className="text-[11px] text-slate-400 font-medium">Urutkan:</span>
        <div className="flex items-center gap-1.5">
          <select
            value={sortField}
            onChange={e => setSortField(e.target.value as SortField)}
            className="min-h-[34px] bg-slate-900 border border-slate-800 text-white text-xs rounded-lg px-2 py-1 focus:ring-1 focus:ring-amber-500"
          >
            <option value="tanggal">Tanggal</option>
            <option value="keluar">Volume Keluar</option>
            <option value="masuk">Volume Masuk</option>
            <option value="pt">Nama PT</option>
            <option value="nomorDn">No. DN</option>
            <option value="pengawas">Pengawas</option>
          </select>
          <button
            type="button"
            onClick={() => setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))}
            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-amber-400 font-semibold cursor-pointer whitespace-nowrap"
          >
            {sortOrder === 'desc' ? 'Terbaru ↓' : 'Terlama ↑'}
          </button>
        </div>
      </div>

      {/* Mobile Transaction Cards (md:hidden) */}
      <div className="md:hidden divide-y divide-slate-800/80">
        {paginatedRecords.length === 0 ? (
          <div className="py-12 px-4 text-center text-slate-500 text-sm">
            Tidak ada catatan data transaksi yang sesuai filter.
          </div>
        ) : (
          paginatedRecords.map((r, index) => {
            const globalIndex = (currentPage - 1) * pageSize + index + 1;
            const flowDiff = (r.flowStop > 0 && r.flowStart > 0) ? (r.flowStop - r.flowStart) : 0;
            const targetVolume = r.keluar > 0 ? r.keluar : r.masuk;
            const hasFlowDiscrepancy = flowDiff > 0 && targetVolume > 0 && Math.abs(flowDiff - targetVolume) > 10;

            return (
              <div key={r.id} className="p-3.5 bg-slate-900/40 hover:bg-slate-800/40 transition-colors">
                {/* Top Meta Row: # + Tanggal + DN | Kategori + Tangki */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-mono text-slate-500 tabular-nums">#{globalIndex}</span>
                    <span className="text-xs font-bold text-white tabular-nums">{r.tanggal}</span>
                    {r.nomorDn && (
                      <span className="text-[11px] font-mono text-slate-400 truncate">• DN {r.nomorDn}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                      {r.keterangan || '-'}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      {r.tangki || '-'}
                    </span>
                  </div>
                </div>

                {/* Main Row: PT & Vessel on left, Volume Masuk/Keluar on right */}
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white truncate">{r.pt || '-'}</div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">
                      {r.namaKapalMobil || '-'}
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    {r.keluar > 0 && (
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-amber-400/80 font-semibold block leading-none mb-0.5">
                          Keluar
                        </span>
                        <div className="text-sm font-extrabold text-amber-400 leading-tight">
                          {unitMode === 'TONASE'
                            ? formatTonase(convertLiterToTon(r.keluar, density), 3)
                            : formatLiter(r.keluar)}
                        </div>
                        {unitMode === 'TONASE' && (
                          <div className="text-[10px] text-slate-400 font-mono">{formatLiter(r.keluar)}</div>
                        )}
                      </div>
                    )}
                    {r.masuk > 0 && (
                      <div className={r.keluar > 0 ? 'mt-1' : ''}>
                        <span className="text-[10px] uppercase tracking-wider text-emerald-400/80 font-semibold block leading-none mb-0.5">
                          Masuk
                        </span>
                        <div className="text-sm font-extrabold text-emerald-400 leading-tight">
                          {unitMode === 'TONASE'
                            ? formatTonase(convertLiterToTon(r.masuk, density), 3)
                            : formatLiter(r.masuk)}
                        </div>
                        {unitMode === 'TONASE' && (
                          <div className="text-[10px] text-slate-400 font-mono">{formatLiter(r.masuk)}</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Operational Details Grid */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] mb-2.5">
                  {r.pengawas && (
                    <span className="px-2 py-0.5 rounded font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30">
                      {r.pengawas}
                    </span>
                  )}
                  {r.timeStart && (
                    <span className="px-2 py-0.5 rounded bg-slate-950/70 text-slate-400 border border-slate-800 tabular-nums inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {r.timeStart}–{r.timeStop || '?'}
                    </span>
                  )}
                  {r.kotakan ? (
                    <span className="px-2 py-0.5 rounded font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      Ktk {r.kotakan}
                    </span>
                  ) : null}
                  {r.keteranganKotakan && (
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        r.keteranganKotakan.includes('TIDAK')
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : r.keteranganKotakan.includes('NEXT')
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {r.keteranganKotakan}
                    </span>
                  )}
                </div>

                {/* Flow Meter Summary if present */}
                {(r.flowStart > 0 || r.flowStop > 0) && (
                  <div className={`text-[11px] font-mono px-2.5 py-1.5 rounded-lg mb-2.5 flex items-center justify-between gap-2 tabular-nums ${
                    hasFlowDiscrepancy
                      ? 'bg-amber-500/10 border border-amber-500/30 text-amber-300'
                      : 'bg-slate-950/60 border border-slate-800/80 text-slate-400'
                  }`}>
                    <span className="truncate">
                      FM: {formatNumber(r.flowStart)} → {formatNumber(r.flowStop)}
                    </span>
                    <span className={`shrink-0 font-bold ${hasFlowDiscrepancy ? 'text-amber-400' : 'text-slate-300'}`}>
                      Δ {formatLiter(flowDiff)} {hasFlowDiscrepancy ? '⚠' : ''}
                    </span>
                  </div>
                )}

                {/* Touch-friendly Action Buttons */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/60">
                  <button
                    onClick={() => onEditRecord(r)}
                    className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-slate-200 hover:text-amber-300 border border-slate-700/80 text-xs font-semibold transition-colors cursor-pointer"
                    aria-label={`Edit transaksi ${r.nomorDn}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => onDeleteRecord(r.id)}
                    className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 hover:bg-rose-500/15 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer"
                    aria-label={`Hapus transaksi ${r.nomorDn}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Full Table Wrapper (hidden on mobile) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800 select-none">
            <tr>
              <th className="py-3 px-3 w-12 text-center">No</th>
              <th
                onClick={() => handleSort('tanggal')}
                className="py-3 px-3 cursor-pointer hover:text-white"
              >
                <div className="flex items-center gap-1">
                  <span>Tanggal</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th className="py-3 px-3">Kategori</th>
              <th
                onClick={() => handleSort('masuk')}
                className="py-3 px-3 text-right cursor-pointer hover:text-white"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Masuk ({unitMode === 'TONASE' ? 'MT' : 'L'})</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort('keluar')}
                className="py-3 px-3 text-right cursor-pointer hover:text-white"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Keluar ({unitMode === 'TONASE' ? 'MT' : 'L'})</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort('nomorDn')}
                className="py-3 px-3 cursor-pointer hover:text-white"
              >
                <div className="flex items-center gap-1">
                  <span>No. DN</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort('pt')}
                className="py-3 px-3 cursor-pointer hover:text-white"
              >
                <div className="flex items-center gap-1">
                  <span>Nama PT</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th className="py-3 px-3">Kapal / Mobil</th>
              <th className="py-3 px-3 text-center">Tangki</th>
              <th className="py-3 px-3">Waktu (Start - Stop)</th>
              <th className="py-3 px-3 text-right">Flow Meter (Awal & Akhir)</th>
              <th
                onClick={() => handleSort('pengawas')}
                className="py-3 px-3 cursor-pointer hover:text-white"
              >
                <div className="flex items-center gap-1">
                  <span>Pengawas</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort('kotakan')}
                className="py-3 px-3 text-center cursor-pointer hover:text-white"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Kotakan</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th className="py-3 px-3">Keterangan Kotakan</th>
              <th className="py-3 px-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            {paginatedRecords.length === 0 ? (
              <tr>
                <td colSpan={15} className="py-12 text-center text-slate-500">
                  Tidak ada catatan data transaksi yang sesuai filter.
                </td>
              </tr>
            ) : (
              paginatedRecords.map((r, index) => {
                const globalIndex = (currentPage - 1) * pageSize + index + 1;
                const flowDiff = (r.flowStop > 0 && r.flowStart > 0) ? (r.flowStop - r.flowStart) : 0;
                const targetVolume = r.keluar > 0 ? r.keluar : r.masuk;
                const hasFlowDiscrepancy = flowDiff > 0 && targetVolume > 0 && Math.abs(flowDiff - targetVolume) > 10;

                return (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-800/40 transition-colors group"
                  >
                    <td className="py-2.5 px-3 text-center text-slate-500 font-mono text-[11px] tabular-nums">
                      {globalIndex}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-white font-semibold tabular-nums">
                      {r.tanggal}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {r.keterangan || '-'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-400 whitespace-nowrap tabular-nums">
                      {r.masuk > 0 ? (
                        unitMode === 'TONASE' ? (
                          <div>
                            <div>{formatTonase(convertLiterToTon(r.masuk, density), 3)}</div>
                            <span className="block text-[10px] text-slate-400 font-normal">{formatLiter(r.masuk)}</span>
                          </div>
                        ) : (
                          formatLiter(r.masuk)
                        )
                      ) : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-amber-400 whitespace-nowrap tabular-nums">
                      {r.keluar > 0 ? (
                        unitMode === 'TONASE' ? (
                          <div>
                            <div>{formatTonase(convertLiterToTon(r.keluar, density), 3)}</div>
                            <span className="block text-[10px] text-slate-400 font-normal">{formatLiter(r.keluar)}</span>
                          </div>
                        ) : (
                          formatLiter(r.keluar)
                        )
                      ) : '-'}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-300">
                      {r.nomorDn || '-'}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-white font-semibold">
                      {r.pt}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-300">
                      {r.namaKapalMobil || '-'}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className="px-1.5 py-0.5 rounded font-bold text-[11px] bg-purple-500/15 text-purple-300 border border-purple-500/30">
                        {r.tangki || '-'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-slate-400 tabular-nums">
                      {r.timeStart ? `${r.timeStart} - ${r.timeStop || '?'}` : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap font-mono text-[11px] tabular-nums">
                      {r.flowStart > 0 || r.flowStop > 0 ? (
                        <div>
                          <span className="text-slate-300">{formatNumber(r.flowStart)} → {formatNumber(r.flowStop)}</span>
                          <span className={`block text-[10px] ${hasFlowDiscrepancy ? 'text-amber-400 font-bold' : 'text-slate-500'}`}>
                            Δ {formatLiter(flowDiff)} {hasFlowDiscrepancy ? '⚠' : ''}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30">
                        {r.pengawas || '-'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap font-bold tabular-nums">
                      {r.kotakan ? (
                        <span className="px-2 py-0.5 rounded text-[11px] bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          {r.kotakan}
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {r.keteranganKotakan ? (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1 ${
                            r.keteranganKotakan.includes('TIDAK')
                              ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                              : r.keteranganKotakan.includes('NEXT')
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {r.keteranganKotakan}
                        </span>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5 opacity-80 group-hover:opacity-100">
                        <button
                          onClick={() => onEditRecord(r)}
                          className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Edit transaksi"
                          aria-label={`Edit transaksi ${r.nomorDn}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteRecord(r.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Hapus transaksi"
                          aria-label={`Hapus transaksi ${r.nomorDn}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3.5 sm:p-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/40 text-xs text-slate-400 tabular-nums">
        <div>
          Menampilkan {sortedRecords.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} -{' '}
          {Math.min(currentPage * pageSize, sortedRecords.length)} dari {sortedRecords.length} data
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Halaman Sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 py-1 font-semibold text-white">
            {currentPage} / {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 flex items-center justify-center p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Halaman Selanjutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
