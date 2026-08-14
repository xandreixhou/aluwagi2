import React, { useState, useEffect } from 'react';
import { WeatherData, ProvinceLocation } from '../types';
import { 
  CloudRain, 
  Sun, 
  CloudSun, 
  Wind, 
  Droplets, 
  Thermometer, 
  AlertTriangle, 
  CheckCircle2, 
  MapPin, 
  RefreshCw,
  Calendar
} from 'lucide-react';

interface WeatherWidgetProps {
  selectedProvince: string;
  setSelectedProvince: (prov: string) => void;
  provinces: ProvinceLocation[];
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  selectedProvince,
  setSelectedProvince,
  provinces,
}) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWeather = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/weather?province=${encodeURIComponent(selectedProvince)}`);
      if (res.ok) {
        const data = await res.json();
        setWeather(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [selectedProvince]);

  const currentProvinceInfo = provinces.find(p => p.name === selectedProvince) || provinces[0];

  return (
    <div className="space-y-6">
      {/* Top Banner & Province Switcher */}
      <div className="bg-gradient-to-r from-blue-900 via-emerald-900 to-emerald-800 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-blue-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-800/80 text-blue-200 text-xs font-semibold mb-2">
            <CloudSun className="w-3.5 h-3.5" />
            <span>Open-Meteo & PAGASA Live Forecast</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Bantay Panahon sa Sakahan: {selectedProvince}
          </h2>
          <p className="text-blue-100 text-xs sm:text-sm mt-1">
            {currentProvinceInfo.region} • Pangunahing Pananim: {currentProvinceInfo.keyCrops.join(', ')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-black/30 border border-white/20 rounded-xl px-3 py-2 text-xs flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-400" />
            <select
              value={selectedProvince}
              onChange={(e) => setSelectedProvince(e.target.value)}
              className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
            >
              {provinces.map((p) => (
                <option key={p.name} value={p.name} className="bg-slate-900 text-white">
                  {p.name} ({p.island})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchWeather}
            disabled={isLoading}
            className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
            title="I-refresh ang panahon"
          >
            <RefreshCw className={`w-4 h-4 text-white ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {weather && (
        <>
          {/* Current Weather Card */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Main Temp Box */}
            <div className="md:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Kasalukuyang Kalagayan
                  </span>
                  <span className="text-xs text-slate-400">
                    Live Data: Asia/Manila Timezone
                  </span>
                </div>

                <div className="flex items-center gap-5 mt-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-50 text-amber-500 border border-amber-200 flex items-center justify-center text-4xl shadow-inner">
                    {weather.precipitationProbability > 60 ? '🌧️' : weather.precipitationProbability > 30 ? '⛅' : '☀️'}
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl sm:text-5xl font-black text-slate-900">
                        {weather.temperature}°C
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        (Heat Index: {weather.apparentTemperature}°C)
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-700 mt-1">
                      {weather.weatherDescription}
                    </p>
                  </div>
                </div>
              </div>

              {/* Weather Stats Bar */}
              <div className="grid grid-cols-3 gap-3 pt-5 mt-5 border-t border-slate-100 text-xs">
                <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-1 text-blue-700 font-semibold mb-0.5">
                    <CloudRain className="w-3.5 h-3.5" />
                    <span>Tsansa ng Ulan</span>
                  </div>
                  <p className="text-base font-bold text-blue-950">
                    {weather.precipitationProbability}%
                  </p>
                </div>

                <div className="p-2.5 bg-cyan-50/60 rounded-xl border border-cyan-100">
                  <div className="flex items-center gap-1 text-cyan-700 font-semibold mb-0.5">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Halumigmig (Humidity)</span>
                  </div>
                  <p className="text-base font-bold text-cyan-950">
                    {weather.humidity}%
                  </p>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-1 text-slate-700 font-semibold mb-0.5">
                    <Wind className="w-3.5 h-3.5" />
                    <span>Bilis ng Hangin</span>
                  </div>
                  <p className="text-base font-bold text-slate-900">
                    {weather.windSpeed} km/h
                  </p>
                </div>
              </div>
            </div>

            {/* Farm Action Plan Card */}
            <div className="md:col-span-5 bg-emerald-900 text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between border border-emerald-800">
              <div>
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-3">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Desisyon sa Sakahan Ngayong Araw</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  Rekomendasyon ng AI Weather Agent
                </h3>
                <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed bg-emerald-950/60 p-3.5 rounded-xl border border-emerald-800/80">
                  {weather.farmingAdvice}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-emerald-800/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-200">Pang-spray ng Abono / Lunas:</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${weather.precipitationProbability < 50 ? 'bg-emerald-700 text-emerald-100' : 'bg-amber-500 text-emerald-950'}`}>
                    {weather.precipitationProbability < 50 ? 'PWEDE MAG-SPRAY' : 'IPAGPALIBAN MUNA'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-200">Pagpapatubig (Irrigation):</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${weather.precipitationProbability > 60 ? 'bg-blue-700 text-blue-100' : 'bg-emerald-800 text-emerald-200'}`}>
                    {weather.precipitationProbability > 60 ? 'HINDI KAILANGAN' : 'MAGDILIG SA HAPON'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast Grid */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>7-Araw na Pagtataya ng Panahon sa {selectedProvince}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weather.forecast7Days.map((day, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border text-center transition-all ${
                    idx === 0
                      ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-400/20'
                      : 'bg-slate-50 hover:bg-slate-100/80 border-slate-200'
                  }`}
                >
                  <p className="font-bold text-slate-800 text-xs">
                    {idx === 0 ? 'Ngayon' : day.dayName}
                  </p>
                  <p className="text-[10px] text-slate-400 mb-2">{day.date.slice(5)}</p>

                  <div className="text-2xl my-1.5">
                    {day.rainProb >= 60 ? '🌧️' : day.rainProb >= 30 ? '⛅' : '☀️'}
                  </div>

                  <p className="text-xs font-black text-slate-900">
                    {day.tempMax}° / <span className="text-slate-500 font-normal">{day.tempMin}°</span>
                  </p>

                  <div className="mt-2 text-[10px] font-semibold text-blue-700 bg-blue-100/70 py-0.5 rounded flex items-center justify-center gap-1">
                    <CloudRain className="w-2.5 h-2.5" />
                    <span>{day.rainProb}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
