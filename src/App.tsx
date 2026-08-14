import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AuthScreen } from './components/AuthScreen';
import { ChatAdvisor } from './components/ChatAdvisor';
import { CropScannerModal } from './components/CropScannerModal';
import { WeatherWidget } from './components/WeatherWidget';
import { MarketBantayPresyo } from './components/MarketBantayPresyo';
import { CropCalendarView } from './components/CropCalendarView';
import { FarmLogbook } from './components/FarmLogbook';
import { SMSSimulator } from './components/SMSSimulator';
import { DemoScriptModal } from './components/DemoScriptModal';
import { SupportedLanguage, ProvinceLocation } from './types';
import provincesData from './data/provinces.json' with { type: 'json' };

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'scanner' | 'weather' | 'market' | 'calendar' | 'logbook' | 'sms'>('chat');
  const [language, setLanguage] = useState<SupportedLanguage>('tl');
  const [selectedProvince, setSelectedProvince] = useState<string>('Batangas');
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState<boolean>(false);
  const [injectedChatQuery, setInjectedChatQuery] = useState<string | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const provinces = provincesData.provinces as ProvinceLocation[];

  const handleLogin = (user: any) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    // Apply user preferences if they registered with them
    if (user?.province) setSelectedProvince(user.province);
    if (user?.preferredLanguage) setLanguage(user.preferredLanguage);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const handleRunDemoQuery = (query: string) => {
    setActiveTab('chat');
    setInjectedChatQuery(query);
  };

  const handleSendScannerToChat = (text: string) => {
    setActiveTab('chat');
    setInjectedChatQuery(text);
  };

  return (
    <>
      {!isAuthenticated ? (
        <AuthScreen provinces={provinces} onLogin={handleLogin} />
      ) : (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {/* Global Application Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={language}
        setLanguage={setLanguage}
        selectedProvince={selectedProvince}
        setSelectedProvince={setSelectedProvince}
        isAudioMuted={isAudioMuted}
        setIsAudioMuted={setIsAudioMuted}
        onOpenDemo={() => setIsDemoModalOpen(true)}
        provinces={provinces}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6">
        {activeTab === 'chat' && (
          <ChatAdvisor
            language={language}
            selectedProvince={selectedProvince}
            isAudioMuted={isAudioMuted}
            onOpenScanner={() => setActiveTab('scanner')}
            initialQuery={injectedChatQuery}
          />
        )}

        {activeTab === 'scanner' && (
          <CropScannerModal
            language={language}
            onSendToChat={handleSendScannerToChat}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherWidget
            selectedProvince={selectedProvince}
            setSelectedProvince={setSelectedProvince}
            provinces={provinces}
          />
        )}

        {activeTab === 'market' && (
          <MarketBantayPresyo />
        )}

        {activeTab === 'calendar' && (
          <CropCalendarView />
        )}

        {activeTab === 'logbook' && (
          <FarmLogbook />
        )}

        {activeTab === 'sms' && (
          <SMSSimulator />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 justify-center">
            <span>🌾 AnluwagiFarm</span>
            <span>•</span>
            <span>Ang AI na kapitbahay ng magsasaka</span>
          </p>
          <p className="text-[11px] text-slate-400">
            Katuwang ang Open-Meteo, DA Bantay Presyo, at Google Gemini AI
          </p>
        </div>
      </footer>

      {/* Hackathon Demo Script Modal */}
      <DemoScriptModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        onRunChatDemo={handleRunDemoQuery}
        onNavigateToTab={(tab) => {
          setActiveTab(tab);
        }}
      />
    </div>
      )}
    </>
  );
}
