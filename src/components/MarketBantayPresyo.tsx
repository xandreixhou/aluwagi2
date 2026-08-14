import React, { useState, useEffect } from 'react';
import { MarketCommodity } from '../types';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Calculator, 
  Store, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle,
  Coins
} from 'lucide-react';

export const MarketBantayPresyo: React.FC = () => {
  const [commodities, setCommodities] = useState<MarketCommodity[]>([]);
  const [selectedCommodityId, setSelectedCommodityId] = useState<string>('mais_yellow');
  const [harvestKg, setHarvestKg] = useState<number>(3000);
  const [customCostPerKg, setCustomCostPerKg] = useState<number>(8.50);

  useEffect(() => {
    fetch('/api/market-prices')
      .then((res) => res.json())
      .then((data) => {
        if (data.commodities) {
          setCommodities(data.commodities);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const selectedCommodity = commodities.find((c) => c.id === selectedCommodityId) || commodities[0];

  // Calculation for profit
  const farmgatePrice = selectedCommodity ? selectedCommodity.farmgatePrice : 18.20;
  const grossRevenue = harvestKg * farmgatePrice;
  const totalCost = harvestKg * customCostPerKg;
  const netProfit = grossRevenue - totalCost;
  const profitMarginPercent = grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-800 to-emerald-900 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-amber-600 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-900/80 text-amber-200 text-xs font-semibold mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>DA-AMAS Bantay Presyo Monitoring</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Presyo ng Pananim & Gabay sa Pagbenta
          </h2>
          <p className="text-amber-100 text-xs sm:text-sm mt-1">
            Real-time farmgate at wholesale monitoring para hindi mabarat ng middlemen ang magsasaka.
          </p>
        </div>
      </div>

      {/* Commodity Quick Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {commodities.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCommodityId(c.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 shadow-xs ${
              selectedCommodity?.id === c.id
                ? 'bg-emerald-800 text-white border-emerald-700 ring-2 ring-emerald-400/30'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
            }`}
          >
            <span>{c.commodity.split(' ')[0]}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${selectedCommodity?.id === c.id ? 'bg-emerald-950 text-amber-300' : 'bg-slate-100 text-slate-800'}`}>
              ₱{c.farmgatePrice.toFixed(2)}
            </span>
          </button>
        ))}
      </div>

      {selectedCommodity && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Active Commodity Details & 30-Day Trend Chart */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
              {/* Header Info */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {selectedCommodity.category}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-0.5">
                    {selectedCommodity.commodity}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Yunit: Bawat kilo ({selectedCommodity.unit})
                  </p>
                </div>

                {/* Sell / Hold Recommendation Badge */}
                <div className="text-right">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                    selectedCommodity.sellOrHold === 'SELL_NOW'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : selectedCommodity.sellOrHold === 'HOLD'
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-blue-100 text-blue-800 border border-blue-300'
                  }`}>
                    {selectedCommodity.sellOrHold === 'SELL_NOW' ? '✅ IBENTA NGAYON' : selectedCommodity.sellOrHold === 'HOLD' ? '⏳ I-IMBAK MUNA (HOLD)' : '⚖️ I-PARTIAL SELL'}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">
                    Rekomendasyon ng AI
                  </p>
                </div>
              </div>

              {/* Price Statistics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-emerald-700 font-semibold block text-[11px]">
                    Presyo sa Bukid (Farmgate)
                  </span>
                  <span className="text-2xl font-black text-emerald-950 block mt-0.5">
                    ₱{selectedCommodity.farmgatePrice.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5 mt-1">
                    {selectedCommodity.change > 0 ? (
                      <>
                        <TrendingUp className="w-3 h-3 text-emerald-600" />
                        <span>+₱{selectedCommodity.change.toFixed(2)} kahapon</span>
                      </>
                    ) : selectedCommodity.change < 0 ? (
                      <>
                        <TrendingDown className="w-3 h-3 text-red-600" />
                        <span>-₱{Math.abs(selectedCommodity.change).toFixed(2)} kahapon</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-3 h-3 text-slate-500" />
                        <span>Walang pagbabago</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-200">
                  <span className="text-blue-700 font-semibold block text-[11px]">
                    Wholesale (Bagsakan)
                  </span>
                  <span className="text-2xl font-black text-blue-950 block mt-0.5">
                    ₱{selectedCommodity.wholesalePrice.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-blue-600 font-medium block mt-1">
                    Margin: +₱{(selectedCommodity.wholesalePrice - selectedCommodity.farmgatePrice).toFixed(2)}/kg
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                  <span className="text-slate-600 font-semibold block text-[11px]">
                    Direksyon ng Merkado
                  </span>
                  <span className="text-base font-bold text-slate-800 block mt-1">
                    {selectedCommodity.trend === 'up' ? '📈 Tumaas ang Demand' : selectedCommodity.trend === 'down' ? '📉 Bumababa' : '➡️ Matatag'}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-1">
                    30-Day Trend
                  </span>
                </div>
              </div>

              {/* DA Market Advice Text */}
              <div className="p-3.5 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-950 leading-relaxed flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-amber-900 mb-0.5">Pagsusuri sa Merkado:</span>
                  <span>{selectedCommodity.advice}</span>
                </div>
              </div>

              {/* 30-Day Price Trend Chart */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Trend ng Farmgate Presyo (Huling 30 Araw)
                </h4>
                <div className="h-56 w-full bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedCommodity.history30d}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#64748b" />
                      <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 11 }} stroke="#64748b" unit="₱" />
                      <Tooltip 
                        formatter={(val: any) => [`₱${Number(val).toFixed(2)} / kg`, 'Farmgate Price']}
                        contentStyle={{ backgroundColor: '#064e3b', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke="#059669" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#f59e0b' }} 
                        activeDot={{ r: 6 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Regional Trading Posts Comparison */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-emerald-600" />
                  <span>Presyo sa Iba't Ibang Bagsakan at Trading Posts</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {selectedCommodity.markets.map((m, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                      <span className="font-medium text-slate-700">{m.marketName}</span>
                      <span className="font-bold text-emerald-800 font-mono">₱{m.price.toFixed(2)}/kg</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Harvest Profit Calculator */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-emerald-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 text-emerald-900 font-bold pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Kalkulador ng Kita sa Ani</h3>
                  <p className="text-[11px] text-slate-500 font-normal">Tantiyahin ang netong kita bago magbenta</p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tinatayang Timbang ng Ani (Kilo / kg):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={harvestKg}
                      onChange={(e) => setHarvestKg(Math.max(1, parseFloat(e.target.value) || 0))}
                      className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50 font-mono"
                    />
                    <span className="font-bold text-slate-500 shrink-0">kg ({(harvestKg / 1000).toFixed(1)} MT)</span>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Gastos sa Produksyon bawat kilo (Abono, binhi, labor):
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-500">₱</span>
                    <input
                      type="number"
                      step="0.5"
                      value={customCostPerKg}
                      onChange={(e) => setCustomCostPerKg(parseFloat(e.target.value) || 0)}
                      className="w-full p-2.5 border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50 font-mono"
                    />
                    <span className="font-bold text-slate-500 shrink-0">/ kilo</span>
                  </div>
                </div>
              </div>

              {/* Profit Breakdown Box */}
              <div className="p-4 bg-emerald-950 text-white rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs text-emerald-200">
                  <span>Kabuuang Benta (Gross Revenue):</span>
                  <span className="font-bold text-white font-mono">
                    ₱{grossRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-red-300">
                  <span>Kabuuang Gastos (Total Cost):</span>
                  <span className="font-bold font-mono">
                    -₱{totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="pt-3 border-t border-emerald-800 flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-amber-300 font-bold block">Netong Tubo / Kita:</span>
                    <span className="text-[10px] text-emerald-300">Margin: {profitMarginPercent}%</span>
                  </div>
                  <span className="text-2xl font-black text-amber-400 font-mono">
                    ₱{netProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <p className="font-bold text-slate-800 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-600" />
                  <span>Tip sa Mas Malaking Kita:</span>
                </p>
                <p>
                  Kung may pasilidad na mag-dry ng mais o palay sa 14% moisture content bago ibenta, maaaring madagdagan ng ₱1.50 hanggang ₱3.00 bawat kilo ang presyo sa millers.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
