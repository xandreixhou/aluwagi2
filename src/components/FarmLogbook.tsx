import React, { useState, useEffect } from 'react';
import { FarmLogEntry } from '../types';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  TrendingUp, 
  Coins, 
  Calendar, 
  CheckCircle2, 
  DollarSign,
  Sprout
} from 'lucide-react';

const STORAGE_KEY = 'anluwagi_farm_logbook_v1';

const initialSampleLogs: FarmLogEntry[] = [
  {
    id: 'log_1',
    date: '2026-08-10',
    cropName: 'Mais (Yellow Corn)',
    activityType: 'Pag-aabono (Fertilizer)',
    details: 'Naglagay ng side-dressing na 46-0-0 Urea (2 sako) sa 2 ektaryang maisan sa Batangas.',
    amountOrQuantity: '2 sako (100 kg)',
    costPhp: 3800,
    location: 'Bukid sa Lipa, Batangas'
  },
  {
    id: 'log_2',
    date: '2026-08-04',
    cropName: 'Mais (Yellow Corn)',
    activityType: 'Pag-spray (Pest/Weed)',
    details: 'Naglagay ng abo at buhangin sa ubod laban sa Fall Armyworm + Neem spray sa hapon.',
    amountOrQuantity: '1 drum (200L concoction)',
    costPhp: 450,
    location: 'Lipa, Batangas'
  },
  {
    id: 'log_3',
    date: '2026-07-28',
    cropName: 'Talong (Eggplant)',
    activityType: 'Pag-aani (Harvest)',
    details: 'Unang pitas ng talong Class A. Naibenta sa Tanauan Trading Post sa ₱38/kg.',
    amountOrQuantity: '450 kg',
    harvestYieldKg: 450,
    earningsPhp: 17100,
    location: 'Tanauan, Batangas'
  }
];

export const FarmLogbook: React.FC = () => {
  const [logs, setLogs] = useState<FarmLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialSampleLogs;
    } catch {
      return initialSampleLogs;
    }
  });

  const [isAdding, setIsAdding] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [cropName, setCropName] = useState('Mais');
  const [activityType, setActivityType] = useState<FarmLogEntry['activityType']>('Pag-aabono (Fertilizer)');
  const [details, setDetails] = useState('');
  const [amountOrQuantity, setAmountOrQuantity] = useState('');
  const [costPhp, setCostPhp] = useState<string>('');
  const [harvestYieldKg, setHarvestYieldKg] = useState<string>('');
  const [earningsPhp, setEarningsPhp] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    } catch (e) {
      console.error(e);
    }
  }, [logs]);

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;

    const newEntry: FarmLogEntry = {
      id: `log_${Date.now()}`,
      date,
      cropName,
      activityType,
      details,
      amountOrQuantity: amountOrQuantity || undefined,
      costPhp: costPhp ? parseFloat(costPhp) : undefined,
      harvestYieldKg: harvestYieldKg ? parseFloat(harvestYieldKg) : undefined,
      earningsPhp: earningsPhp ? parseFloat(earningsPhp) : undefined,
    };

    setLogs([newEntry, ...logs]);
    setIsAdding(false);
    setDetails('');
    setAmountOrQuantity('');
    setCostPhp('');
    setHarvestYieldKg('');
    setEarningsPhp('');
  };

  const handleDelete = (id: string) => {
    setLogs(logs.filter(l => l.id !== id));
  };

  // Metrics
  const totalCost = logs.reduce((acc, curr) => acc + (curr.costPhp || 0), 0);
  const totalEarnings = logs.reduce((acc, curr) => acc + (curr.earningsPhp || 0), 0);
  const totalHarvestKg = logs.reduce((acc, curr) => acc + (curr.harvestYieldKg || 0), 0);
  const netBalance = totalEarnings - totalCost;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-800 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-emerald-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 text-amber-300 text-xs font-semibold mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Talaan ng Sakahan (Farm Diary)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Talaan ng Gawain, Abono, at Kita sa Bukid
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1">
            Itala ang bawat araw ng pagtatanim, pag-aabono, gastos, at ani upang malinaw ang kwenta ng kita.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs rounded-xl shadow transition-transform active:scale-95 flex items-center gap-2 shrink-0 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Isara ang Form' : 'Magdagdag ng Tala'}</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">Kabuuang Ani (Harvest)</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">
            {totalHarvestKg.toLocaleString()} <span className="text-xs font-normal text-slate-500">kg</span>
          </span>
          <span className="text-[10px] text-emerald-600 font-medium mt-1 block">Timbang ng produkto</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">Kabuuang Benta (Gross Sales)</span>
          <span className="text-2xl font-black text-emerald-700 block mt-1">
            ₱{totalEarnings.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 mt-1 block">Pumasok na bayad</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">Kabuuang Gastos (Expenses)</span>
          <span className="text-2xl font-black text-red-600 block mt-1">
            ₱{totalCost.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 mt-1 block">Abono, binhi, labor</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 block">Netong Tubo (Balance)</span>
          <span className={`text-2xl font-black block mt-1 ${netBalance >= 0 ? 'text-emerald-800' : 'text-red-600'}`}>
            ₱{netBalance.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 mt-1 block">{netBalance >= 0 ? 'Tubo sa Sakahan' : 'Luging Balanse'}</span>
        </div>
      </div>

      {/* Add New Entry Form */}
      {isAdding && (
        <form onSubmit={handleAddLog} className="bg-white p-5 sm:p-6 rounded-2xl border border-emerald-300 shadow-md space-y-4 animate-fadeIn">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span>Bagong Tala sa Talaan ng Sakahan</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Petsa:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Pananim:</label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="Hal. Mais, Palay, Talong"
                className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Uri ng Gawain:</label>
              <select
                value={activityType}
                onChange={(e) => setActivityType(e.target.value as any)}
                className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 font-medium cursor-pointer"
              >
                <option value="Pagtatanim (Planting)">🌱 Pagtatanim (Planting)</option>
                <option value="Pag-aabono (Fertilizer)">🧪 Pag-aabono (Fertilizer)</option>
                <option value="Pag-spray (Pest/Weed)">🛡️ Pag-spray (Pest/Weed)</option>
                <option value="Pag-aani (Harvest)">🧺 Pag-aani (Harvest)</option>
                <option value="Gastos (Expense)">💸 Gastos (Expense)</option>
                <option value="Tala (Note)">📝 Tala (Note)</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-slate-700 mb-1">Mga Detalye ng Ginawa:</label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Halimbawa: Nag-apply ng 2 sako ng 14-14-14 bilang basal fertilizer sa 1 ektaryang sakahan..."
              rows={2}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 font-medium"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Dami / Sukat (Opsyonal):</label>
              <input
                type="text"
                value={amountOrQuantity}
                onChange={(e) => setAmountOrQuantity(e.target.value)}
                placeholder="Hal. 2 sako / 500 kg"
                className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Gastos (PHP) kung meron:</label>
              <input
                type="number"
                value={costPhp}
                onChange={(e) => setCostPhp(e.target.value)}
                placeholder="0.00"
                className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Benta / Kinita (PHP) kung ani:</label>
              <input
                type="number"
                value={earningsPhp}
                onChange={(e) => setEarningsPhp(e.target.value)}
                placeholder="0.00"
                className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Kanselahin
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow"
            >
              I-save ang Tala
            </button>
          </div>
        </form>
      )}

      {/* Log List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
            Kasaysayan ng mga Tala ({logs.length})
          </h3>
          <span className="text-[11px] text-slate-500">Naka-save sa device</span>
        </div>

        {logs.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            Wala pang nakatalang tala. Pindutin ang "Magdagdag ng Tala" sa itaas.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <div key={log.id} className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex items-start justify-between gap-4 text-xs">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {log.cropName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {log.activityType}
                    </span>
                    <span className="text-slate-400 text-[11px] flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {log.date}
                    </span>
                  </div>

                  <p className="text-slate-700 leading-relaxed font-normal">
                    {log.details}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                    {log.amountOrQuantity && (
                      <span>Dami: <strong>{log.amountOrQuantity}</strong></span>
                    )}
                    {log.costPhp && (
                      <span className="text-red-600 font-semibold">Gastos: ₱{log.costPhp.toLocaleString()}</span>
                    )}
                    {log.earningsPhp && (
                      <span className="text-emerald-700 font-bold">Benta: ₱{log.earningsPhp.toLocaleString()}</span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(log.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                  title="Burahin ang tala"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
