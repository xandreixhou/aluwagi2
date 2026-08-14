import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  Play, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Smartphone, 
  Cpu, 
  MessageSquare, 
  ExternalLink 
} from 'lucide-react';

interface DemoScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunChatDemo: (query: string) => void;
  onNavigateToTab: (tab: 'chat' | 'scanner' | 'weather' | 'market' | 'calendar' | 'logbook' | 'sms') => void;
}

export const DemoScriptModal: React.FC<DemoScriptModalProps> = ({
  isOpen,
  onClose,
  onRunChatDemo,
  onNavigateToTab,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const demoSteps = [
    {
      time: '0:00 - 0:30',
      title: '1. Ang Suliranin ng Magsasaka (The Hook)',
      speakerScript: '"53% ng mga Pilipino ay nakasalalay sa agrikultura. Ngunit ang mga maliliit na magsasaka ay walang agarang access sa agronomic experts, real-time weather alerts, at patas na presyo sa pamilihan, kaya madalas silang mabiktima ng middleman at peste."',
      actionLabel: 'Pumunta sa AI Chat Advisor',
      action: () => {
        onNavigateToTab('chat');
      }
    },
    {
      time: '0:30 - 1:30',
      title: '2. Live Demo: Batangas Corn Farmer Scenario',
      speakerScript: '"Subukan natin magtanong bilang isang magsasaka sa Batangas: \'Magsasaka ako sa Batangas. Mais ang pananim ko. Ano ang dapat kong gawin ngayong Agosto?\'"',
      actionLabel: '🚀 I-play ang Batangas Corn Query sa AI Chat',
      action: () => {
        onRunChatDemo('Magsasaka ako sa Batangas. Mais ang pananim ko. Ano ang dapat kong gawin ngayong Agosto?');
        onClose();
      }
    },
    {
      time: '1:30 - 2:00',
      title: '3. Feature Phone & SMS Relay Demo',
      speakerScript: '"Paano naman ang mga magsasakang walang smartphone o internet sa bundok? Gamit ang Semaphore SMS webhook, ang parehong AI brain ay nagpapadala ng compressed advice na mas mababa sa 160 characters."',
      actionLabel: '📱 Buksan ang SMS Relay & Nokia Simulator',
      action: () => {
        onNavigateToTab('sms');
        onClose();
      }
    },
    {
      time: '2:00 - 2:30',
      title: '4. Multi-Agent & Vision Diagnosis Architecture',
      speakerScript: '"Binubuo ito ng 5 integrated agents: CropAdvisor, WeatherAgent (Open-Meteo), MarketPriceAgent (DA Bantay Presyo), PestDiagnosis Vision, at SMSRelay."',
      actionLabel: '🔍 Subukan ang Vision Pest Scanner',
      action: () => {
        onNavigateToTab('scanner');
        onClose();
      }
    },
    {
      time: '2:30 - 3:00',
      title: '5. Konklusyon (Closing Statement)',
      speakerScript: '"AnluwagiFarm: Ang AI na kapitbahay ng magsasaka. Tunay na teknolohiyang may malasakit para sa bawat Ka-Agri."',
      actionLabel: 'Tingnan ang DA Bantay Presyo & Profit Calculator',
      action: () => {
        onNavigateToTab('market');
        onClose();
      }
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-emerald-200 space-y-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center font-black">
              🎤
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">
                3-Minute Hackathon Demo Script
              </h3>
              <p className="text-xs text-slate-500">
                Interactive presentation guide na may 1-click test triggers
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Selector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {demoSteps.map((step, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                currentStep === idx
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Step {idx + 1} ({step.time.split(' - ')[0]})
            </button>
          ))}
        </div>

        {/* Active Step Content */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>{demoSteps[currentStep].title}</span>
            </h4>
            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
              ⏱️ {demoSteps[currentStep].time}
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Sasabihin ng Presenter (Pitch Script):
            </span>
            <p className="text-sm font-medium text-slate-800 italic leading-relaxed">
              {demoSteps[currentStep].speakerScript}
            </p>
          </div>

          <button
            onClick={demoSteps[currentStep].action}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2 transition-transform active:scale-95"
          >
            <Play className="w-4 h-4 text-amber-300" />
            <span>{demoSteps[currentStep].actionLabel}</span>
          </button>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between pt-2 text-xs">
          <button
            disabled={currentStep === 0}
            onClick={() => setCurrentStep((p) => p - 1)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg disabled:opacity-40 font-semibold"
          >
            Bumalik (Previous)
          </button>

          <span className="text-slate-400 font-medium">
            Hakbang {currentStep + 1} sa {demoSteps.length}
          </span>

          <button
            disabled={currentStep === demoSteps.length - 1}
            onClick={() => setCurrentStep((p) => p + 1)}
            className="px-4 py-1.5 bg-emerald-800 text-white rounded-lg disabled:opacity-40 font-bold flex items-center gap-1"
          >
            <span>Susunod</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
