import React, { useState, useEffect } from 'react';
import { MonthlyPestRisk, CropInfo } from '../types';
import { 
  Calendar, 
  AlertTriangle, 
  ShieldCheck, 
  FlaskConical, 
  Leaf, 
  Check, 
  ChevronRight, 
  Info 
} from 'lucide-react';

export const CropCalendarView: React.FC = () => {
  const [calendarData, setCalendarData] = useState<MonthlyPestRisk[]>([]);
  const [cropsData, setCropsData] = useState<CropInfo[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1); // 1-12
  const [activeTab, setActiveTab] = useState<'calendar' | 'recipes'>('calendar');

  useEffect(() => {
    fetch('/api/pest-calendar')
      .then((res) => res.json())
      .then((data) => {
        if (data.monthlyCalendar) setCalendarData(data.monthlyCalendar);
      })
      .catch((err) => console.error(err));

    fetch('/api/crops')
      .then((res) => res.json())
      .then((data) => {
        if (data.crops) setCropsData(data.crops);
      })
      .catch((err) => console.error(err));
  }, []);

  const currentMonthData = calendarData.find((m) => m.month === selectedMonth) || calendarData[7];

  const organicRecipes = [
    {
      name: 'FPJ (Fermented Plant Juice) - Pampalago at Pampataba',
      targetUse: 'Vegetative stage (unang 30 araw) ng palay, mais, talong, kamatis',
      ingredients: ['1 kg Sariwang talbos ng kangkong o saha ng saging', '1/2 kg Molasses o Asukal na Pula (Brown Sugar)'],
      steps: [
        'Hiwain nang pino ang sariwang talbos bago sumikat ang araw (mas marami ang enzymes).',
        'Ihalo ang asukal na pula o molasses sa hiwang halaman sa isang timba o banga.',
        'Takpan ng malinis na papel na manila o tela at itali ng goma. Ilagay sa malamig at madilim na lugar.',
        'Pagkatapos ng 7 araw, salain ang katas. Gamitin ang 2 kutsara ng FPJ sa bawat 1 litrong tubig bilang foliar spray linggu-linggo.'
      ]
    },
    {
      name: 'FAA (Fish Amino Acid) - Mayamang Nitrogen Booster',
      targetUse: 'Pampalaki ng tangkay at pampaberde ng dahon',
      ingredients: ['1 kg Laman-loob o hasang ng isda / trash fish', '1 kg Molasses o Asukal na Pula'],
      steps: [
        'Paghaluin ang sariwang isda at molasses sa loob ng plastic container.',
        'I-ferment ng 15 hanggang 21 araw sa madilim na lugar.',
        'Salain at i-imbak. I-spray sa lupa o dahon (1-2 kutsara sa bawat 1 galon ng tubig).'
      ]
    },
    {
      name: 'CalPhos (Water-Soluble Calcium Phosphate)',
      targetUse: 'Pamumulaklak at pamumunga (pampatibay ng balat ng kamatis at pampataba ng butil)',
      ingredients: ['1 kg Inihaw na balat ng itlog o buto ng hayop', '5 Litrong Suka ng Tuba o Sukang Puti'],
      steps: [
        'Ihawan o tustahin ang balat ng itlog hanggang maging bahagyang kulay kape (huwag sunugin).',
        'Ilagay sa garapon at dahan-dahang ibuhos ang suka (magbubula ito dahil sa calcium reaction).',
        'I-ferment ng 7-10 araw. I-spray sa panahong nagsisimulang mamulaklak ang tanim.'
      ]
    },
    {
      name: 'Abo ng Kahoy + Buhangin (Pamatay Harabas / Armyworm)',
      targetUse: 'Proteksyon sa ubod ng mais at gulay laban sa Fall Armyworm',
      ingredients: ['1 bahagi pinong abo ng kahoy mula sa lutuan', '2 bahagi pinong tuyong buhangin'],
      steps: [
        'Paghaluin nang mabuti ang tuyong abo at buhangin.',
        'Tuwing madaling-araw o pagkatapos ng dilig, maghulog ng 1/2 kutsarita ng pinaghalong abo sa mismong gitnang ubod ng bawat puno ng mais.',
        'Dudurog ito sa balat ng uod kapag gumapang at sipsipin ang moisture, dahilan upang mamatay ang uod nang hindi gumagamit ng kemikal.'
      ]
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-emerald-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/80 text-amber-300 text-xs font-semibold mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>Pang-agrikulturang Kalendaryo ng Pilipinas</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Kalendaryo ng Peste, Bagyo, at Organikong Lunas
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1">
            Alamin ang buwanang banta ng peste (Harabas, Stem Borer, Thrips) at gabay sa paggawa ng natural na pataba.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex bg-emerald-950 p-1 rounded-xl border border-emerald-700 text-xs shrink-0">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'calendar' ? 'bg-amber-400 text-emerald-950' : 'text-emerald-200 hover:text-white'
            }`}
          >
            Buwanang Kalendaryo
          </button>
          <button
            onClick={() => setActiveTab('recipes')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              activeTab === 'recipes' ? 'bg-amber-400 text-emerald-950' : 'text-emerald-200 hover:text-white'
            }`}
          >
            Organikong Concoctions
          </button>
        </div>
      </div>

      {activeTab === 'calendar' ? (
        <div className="space-y-6">
          {/* Month Horizontal Selector Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
            {calendarData.map((m) => {
              const isSelected = m.month === selectedMonth;
              const isCurrent = m.month === (new Date().getMonth() + 1);
              return (
                <button
                  key={m.month}
                  onClick={() => setSelectedMonth(m.month)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex flex-col items-center min-w-[85px] ${
                    isSelected
                      ? 'bg-emerald-800 text-white border-emerald-700 ring-2 ring-emerald-400/40'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <span className="text-[10px] text-slate-400 font-normal">Buwan {m.month}</span>
                  <span>{m.monthName.split(' ')[0]}</span>
                  {isCurrent && (
                    <span className="text-[9px] px-1 bg-amber-400 text-emerald-950 rounded font-black mt-0.5">
                      NGAYON
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {currentMonthData && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Monthly Risk Overview */}
              <div className="lg:col-span-8 space-y-4">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-xl font-black text-slate-900">
                        {currentMonthData.monthName}
                      </h3>
                      <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                        Klima / Panahon: {currentMonthData.season}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-bold">
                      {currentMonthData.highRiskPests.length} Pangunahing Peste
                    </span>
                  </div>

                  {/* Monthly Farming Tip */}
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 leading-relaxed flex items-start gap-2.5">
                    <Info className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-emerald-900 mb-0.5 font-bold">Payo sa Buwang Ito:</strong>
                      <span>{currentMonthData.farmingTip}</span>
                    </div>
                  </div>

                  {/* Pests list */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Mga Peste at Sakit na Dapat Bantayan:
                    </h4>

                    <div className="space-y-3">
                      {currentMonthData.highRiskPests.map((pest: any, i: number) => (
                        <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                              <h5 className="font-bold text-slate-900 text-sm">
                                {pest.pestName}
                              </h5>
                              <span className="text-[11px] text-slate-500 font-medium">
                                (Pananim: {pest.crop})
                              </span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              pest.riskLevel === 'Napakataas' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {pest.riskLevel}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                            <div className="p-2 bg-white rounded-lg border border-slate-200">
                              <strong className="text-slate-700 block mb-0.5">Sintomas:</strong>
                              <span className="text-slate-600">{pest.symptoms}</span>
                            </div>
                            <div className="p-2 bg-emerald-50/70 rounded-lg border border-emerald-200">
                              <strong className="text-emerald-900 block mb-0.5">Lunas at Pag-iingat:</strong>
                              <span className="text-emerald-950">{pest.remedy}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Crop Knowledge Quick Reference */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-emerald-600" />
                    <span>Mga Pananim sa Pilipinas</span>
                  </h4>
                  <div className="space-y-2 text-xs">
                    {cropsData.slice(0, 5).map((crop) => (
                      <div key={crop.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-800">
                          <span className="flex items-center gap-1.5">
                            <span>{crop.icon}</span>
                            <span>{crop.name}</span>
                          </span>
                          <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-100 px-1.5 py-0.5 rounded">
                            {crop.growingDays.split(' ')[0]} Araw
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Lupa: {crop.idealSoil.split(',')[0]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Organic Concoctions View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {organicRecipes.map((recipe, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-5 sm:p-6 border border-emerald-200 shadow-sm space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {recipe.name}
                  </h3>
                  <p className="text-xs text-emerald-700 font-medium mt-0.5">
                    Gamit: {recipe.targetUse}
                  </p>
                </div>
              </div>

              {/* Ingredients */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <strong className="block text-slate-700 mb-1 font-bold">Mga Sangkap:</strong>
                <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                  {recipe.ingredients.map((ing, i) => (
                    <li key={i}>{ing}</li>
                  ))}
                </ul>
              </div>

              {/* Steps */}
              <div className="text-xs space-y-2">
                <strong className="block text-slate-800 font-bold">Paraan ng Paggawa at Paggamit:</strong>
                <ol className="space-y-1.5 text-slate-600">
                  {recipe.steps.map((st, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
