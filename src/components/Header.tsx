import React from 'react';
import { SupportedLanguage } from '../types';
import { 
  Sprout, 
  CloudSun, 
  TrendingUp, 
  CalendarDays, 
  BookOpen, 
  Smartphone, 
  ScanLine, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  MapPin, 
  Languages 
} from 'lucide-react';

interface HeaderProps {
  activeTab: 'chat' | 'scanner' | 'weather' | 'market' | 'calendar' | 'logbook' | 'sms';
  setActiveTab: (tab: 'chat' | 'scanner' | 'weather' | 'market' | 'calendar' | 'logbook' | 'sms') => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  selectedProvince: string;
  setSelectedProvince: (prov: string) => void;
  isAudioMuted: boolean;
  setIsAudioMuted: (muted: boolean) => void;
  onOpenDemo: () => void;
  provinces: { name: string; region: string }[];
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  selectedProvince,
  setSelectedProvince,
  isAudioMuted,
  setIsAudioMuted,
  onOpenDemo,
  provinces,
}) => {
  return (
    <header className="bg-emerald-900 text-white shadow-lg sticky top-0 z-40 border-b border-emerald-800">
      {/* Top micro-bar: Philippine colors accent & status */}
      <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-amber-400 to-red-600" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand & Tagline */}
          <div className="flex items-center gap-3">
            <button 
              id="brand-home-btn"
              onClick={() => setActiveTab('chat')} 
              className="flex items-center gap-2.5 text-left focus:outline-none group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-bold text-xl shadow-md group-hover:scale-105 transition-transform">
                🌾
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-lg sm:text-xl tracking-tight text-white flex items-center gap-1.5">
                    Anluwagi<span className="text-amber-400">Farm</span>
                  </h1>
                  <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-800 text-emerald-200 border border-emerald-700">
                    🇵🇭 DA & PAGASA Grounded
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-emerald-200/90 font-medium line-clamp-1">
                  Ang AI na kapitbahay ng magsasaka
                </p>
              </div>
            </button>
          </div>

          {/* Controls: Province, Language, Audio, Demo */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Province Selector */}
            <div className="flex items-center bg-emerald-950/70 border border-emerald-700/60 rounded-lg px-2 py-1 text-xs text-emerald-100">
              <MapPin className="w-3.5 h-3.5 text-amber-400 mr-1.5 shrink-0" />
              <select
                id="province-select"
                value={selectedProvince}
                onChange={(e) => setSelectedProvince(e.target.value)}
                className="bg-transparent text-emerald-100 text-xs font-medium focus:outline-none cursor-pointer pr-1"
              >
                {provinces.map((p) => (
                  <option key={p.name} value={p.name} className="bg-emerald-900 text-white">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center bg-emerald-950/70 border border-emerald-700/60 rounded-lg px-2 py-1 text-xs text-emerald-100">
              <Languages className="w-3.5 h-3.5 text-amber-400 mr-1.5 shrink-0" />
              <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="bg-transparent text-emerald-100 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                <option value="tl" className="bg-emerald-900 text-white">Tagalog / Filipino</option>
                <option value="ceb" className="bg-emerald-900 text-white">Bisaya / Cebuano</option>
                <option value="ilo" className="bg-emerald-900 text-white">Ilokano</option>
                <option value="en" className="bg-emerald-900 text-white">English</option>
              </select>
            </div>

            {/* Audio Toggle */}
            <button
              id="toggle-audio-btn"
              onClick={() => setIsAudioMuted(!isAudioMuted)}
              title={isAudioMuted ? 'I-on ang boses ng AI' : 'I-mute ang boses'}
              className={`p-1.5 rounded-lg border transition-colors ${
                isAudioMuted
                  ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400 hover:text-white'
                  : 'bg-amber-400 text-emerald-950 border-amber-300 font-medium'
              }`}
            >
              {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Hackathon Demo Script Button */}
            <button
              id="demo-script-btn"
              onClick={onOpenDemo}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-bold rounded-lg shadow transition-transform active:scale-95 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-900" />
              <span className="hidden sm:inline">3-Min Demo Script</span>
              <span className="sm:hidden">Demo</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto pt-2.5 pb-0.5 no-scrollbar text-xs font-medium border-t border-emerald-800/80 mt-2">
          <button
            id="tab-chat"
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'chat'
                ? 'bg-amber-400 text-emerald-950 font-bold shadow-sm'
                : 'text-emerald-200 hover:bg-emerald-800/60 hover:text-white'
            }`}
          >
            <Sprout className="w-4 h-4" />
            <span>Payo ng AI (Chat)</span>
          </button>

          <button
            id="tab-scanner"
            onClick={() => setActiveTab('scanner')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'scanner'
                ? 'bg-amber-400 text-emerald-950 font-bold shadow-sm'
                : 'text-emerald-200 hover:bg-emerald-800/60 hover:text-white'
            }`}
          >
            <ScanLine className="w-4 h-4" />
            <span>Suri-Peste (Scanner)</span>
          </button>

          <button
            id="tab-weather"
            onClick={() => setActiveTab('weather')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'weather'
                ? 'bg-amber-400 text-emerald-950 font-bold shadow-sm'
                : 'text-emerald-200 hover:bg-emerald-800/60 hover:text-white'
            }`}
          >
            <CloudSun className="w-4 h-4" />
            <span>Bantay Panahon</span>
          </button>

          <button
            id="tab-market"
            onClick={() => setActiveTab('market')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'market'
                ? 'bg-amber-400 text-emerald-950 font-bold shadow-sm'
                : 'text-emerald-200 hover:bg-emerald-800/60 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>DA Bantay Presyo</span>
          </button>

          <button
            id="tab-calendar"
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'calendar'
                ? 'bg-amber-400 text-emerald-950 font-bold shadow-sm'
                : 'text-emerald-200 hover:bg-emerald-800/60 hover:text-white'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Kalendaryo ng Pananim</span>
          </button>

          <button
            id="tab-logbook"
            onClick={() => setActiveTab('logbook')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'logbook'
                ? 'bg-amber-400 text-emerald-950 font-bold shadow-sm'
                : 'text-emerald-200 hover:bg-emerald-800/60 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Talaan ng Sakahan</span>
          </button>

          <button
            id="tab-sms"
            onClick={() => setActiveTab('sms')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              activeTab === 'sms'
                ? 'bg-amber-400 text-emerald-950 font-bold shadow-sm'
                : 'text-emerald-200 hover:bg-emerald-800/60 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>SMS Relay & Webhook</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
