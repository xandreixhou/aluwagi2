import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, SupportedLanguage } from '../types';
import { speakText, stopSpeaking, isSpeaking } from '../utils/voiceSpeech';
import { 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  Sparkles, 
  Sprout, 
  CloudSun, 
  TrendingUp, 
  ShieldAlert, 
  Smartphone, 
  Loader2,
  Camera
} from 'lucide-react';

interface ChatAdvisorProps {
  language: SupportedLanguage;
  selectedProvince: string;
  isAudioMuted: boolean;
  onOpenScanner: () => void;
  initialQuery?: string;
}

const defaultSuggestions = [
  'Magsasaka ako sa Batangas. Mais ang pananim ko. Ano ang dapat kong gawin ngayong Agosto?',
  'Magkano ang bentahan ng Palay at Mais sa merkado ngayon? Dapat ba akong magbenta o mag-imbak?',
  'May naninilaw at nalalantang talbos ang mga talong ko, anong likas na gamot ang pwede?',
  'Maaari ba akong mag-spray ng abono sa Isabela bukas batay sa panahon?',
  'Paano gumawa ng FPJ (Fermented Plant Juice) para pampataba ng gulay?'
];

export const ChatAdvisor: React.FC<ChatAdvisorProps> = ({
  language,
  selectedProvince,
  isAudioMuted,
  onOpenScanner,
  initialQuery,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      content: `🌾 **Magandang araw, Ka-Agri sa ${selectedProvince}!**\n\nAko si **AnluwagiFarm**, ang iyong AI na kapitbahay sa bukid. Narito ako upang magbigay ng:\n- 🌱 **Wastong pag-aalaga at abonohan** sa iyong pananim\n- ⛅ **Lagay ng panahon sa ${selectedProvince}** mula sa Open-Meteo & PAGASA\n- 🛡️ **Likas at organikong lunas sa mga peste** (gaya ng Harabas, BPH, Stem Borer)\n- 🏷️ **Pinakabagong presyo sa DA Bantay Presyo** at payo sa pagbenta\n\n*Ano ang maitutulong ko sa iyong bukid ngayon?*`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      smsPreview: '🌾Anluwagi: Kumusta Ka-Agri! Handa akong tumulong sa payo sa pananim, panahon, peste, at DA Bantay Presyo. I-text ang iyong tanong.',
      activeAgents: ['crop', 'weather', 'market', 'pest', 'sms']
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (initialQuery) {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle Speech Recognition for voice typing
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Hindi suportado ang voice recognition sa browser na ito. Pakisulat ang iyong tanong.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = language === 'en' ? 'en-PH' : 'fil-PH';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          province: selectedProvince,
          language,
          month: new Date().getMonth() + 1
        })
      });

      if (!res.ok) {
        throw new Error('Chat API returned error');
      }

      const data = await res.json();

      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: 'assistant',
        content: data.fullResponse,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        smsPreview: data.smsSummary,
        agentBreakdown: data.agentBreakdown,
        activeAgents: data.activeAgents
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Auto audio readout if not muted
      if (!isAudioMuted) {
        setSpeakingMessageId(aiMessage.id);
        speakText(aiMessage.content, language).then(() => {
          setSpeakingMessageId(null);
        });
      }
    } catch (error) {
      console.error(error);
      const fallbackMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        sender: 'assistant',
        content: `Paumanhin, nagkaroon ng pansamantalang pagkaantala sa koneksyon. Ngunit paalala para sa bukid sa ${selectedProvince}: bantayan ang mga uod at panatilihing maayos ang drainage canals.`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSpeech = (msgId: string, content: string) => {
    if (speakingMessageId === msgId) {
      stopSpeaking();
      setSpeakingMessageId(null);
    } else {
      stopSpeaking();
      setSpeakingMessageId(msgId);
      speakText(content, language).then(() => {
        setSpeakingMessageId(null);
      });
    }
  };

  const handleCopySMS = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-h-[820px] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            {msg.sender === 'assistant' ? (
              <div className="max-w-3xl w-full bg-white rounded-2xl p-4 sm:p-5 border border-emerald-100 shadow-sm space-y-3.5">
                {/* Agent Header Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs">
                      🌾
                    </span>
                    <span>AnluwagiFarm AI</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                      Multi-Agent System
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      id={`speak-btn-${msg.id}`}
                      onClick={() => handleToggleSpeech(msg.id, msg.content)}
                      className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
                        speakingMessageId === msg.id
                          ? 'bg-amber-400 text-emerald-950 border-amber-300 font-bold'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                      title="Pakinggan ang payo"
                    >
                      {speakingMessageId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span className="text-[11px]">Itigil</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span className="text-[11px]">Pakinggan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Main Content with markdown formatting */}
                <div className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                  {msg.content}
                </div>

                {/* Multi-Agent Breakdown Cards */}
                {msg.agentBreakdown && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
                    {msg.agentBreakdown.weatherAgent && (
                      <div className="p-2.5 bg-blue-50/70 border border-blue-100 rounded-xl">
                        <div className="flex items-center gap-1.5 font-bold text-blue-900 mb-1">
                          <CloudSun className="w-3.5 h-3.5 text-blue-600" />
                          <span>Weather Agent: {selectedProvince}</span>
                        </div>
                        <p className="text-blue-950 text-[11px]">
                          {msg.agentBreakdown.weatherAgent.currentWeatherNote}
                        </p>
                        <span className="inline-block mt-1 text-[10px] font-semibold text-blue-800 bg-blue-100/80 px-2 py-0.5 rounded">
                          {msg.agentBreakdown.weatherAgent.spraySafe ? '✅ Ligtas mag-spray' : '⚠️ Ulan alert: Huwag mag-spray'}
                        </span>
                      </div>
                    )}

                    {msg.agentBreakdown.marketPriceAgent && (
                      <div className="p-2.5 bg-amber-50/70 border border-amber-200/80 rounded-xl">
                        <div className="flex items-center gap-1.5 font-bold text-amber-900 mb-1">
                          <TrendingUp className="w-3.5 h-3.5 text-amber-700" />
                          <span>DA Bantay Presyo</span>
                        </div>
                        <p className="text-amber-950 text-[11px]">
                          Farmgate: <strong>{msg.agentBreakdown.marketPriceAgent.currentPrice}</strong> ({msg.agentBreakdown.marketPriceAgent.recommendation})
                        </p>
                        <p className="text-[10px] text-amber-800 mt-0.5">
                          Trading Hub: {msg.agentBreakdown.marketPriceAgent.bestMarket}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* SMS Compression Card (For Feature Phone Relay) */}
                {msg.smsPreview && (
                  <div className="mt-2 p-3 bg-emerald-950 text-emerald-100 rounded-xl border border-emerald-800 text-xs">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[11px]">
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>SMS Relay Format (&lt;160 chars para sa Nokia/Basic Phones)</span>
                      </div>
                      <button
                        onClick={() => handleCopySMS(msg.smsPreview!, msg.id)}
                        className="px-2 py-0.5 bg-emerald-800 hover:bg-emerald-700 text-emerald-100 rounded text-[10px] font-semibold flex items-center gap-1 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-300" />
                            <span>Nakopya</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Kopyahin SMS</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="font-mono text-[11px] bg-black/40 p-2 rounded border border-emerald-900/60 leading-relaxed text-emerald-200">
                      {msg.smsPreview}
                    </p>
                    <div className="flex justify-between items-center text-[10px] text-emerald-400 mt-1">
                      <span>Bilang ng titik: {msg.smsPreview.length} / 160</span>
                      <span>Semaphore PH Ready</span>
                    </div>
                  </div>
                )}

                <div className="text-[10px] text-slate-400 text-right">
                  {msg.timestamp}
                </div>
              </div>
            ) : (
              <div className="max-w-xl bg-emerald-700 text-white rounded-2xl rounded-br-none p-3.5 sm:p-4 shadow-sm space-y-1">
                <p className="text-sm font-medium">{msg.content}</p>
                <p className="text-[10px] text-emerald-200 text-right">{msg.timestamp}</p>
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-500 bg-white p-3.5 rounded-2xl border border-slate-200 max-w-sm text-xs shadow-sm">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Kinukunsulta ang Weather, DA Presyo, at Crop Specialist...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips */}
      <div className="px-3 py-2 bg-slate-100 border-t border-slate-200 overflow-x-auto no-scrollbar flex items-center gap-1.5 shrink-0">
        <span className="text-[11px] font-bold text-slate-500 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Subukan:</span>
        </span>
        {defaultSuggestions.map((sug, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(sug)}
            className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-full text-xs whitespace-nowrap transition-colors shrink-0 shadow-xs"
          >
            {sug.length > 45 ? `${sug.slice(0, 45)}...` : sug}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2">
        {/* Photo Camera Scanner Shortcut */}
        <button
          id="scanner-shortcut-btn"
          onClick={onOpenScanner}
          className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors shrink-0"
          title="Litratuhan ang dahon/peste"
        >
          <Camera className="w-5 h-5" />
        </button>

        {/* Voice Input Mic */}
        <button
          id="voice-mic-btn"
          onClick={toggleListening}
          className={`p-2.5 rounded-xl border transition-all shrink-0 ${
            isListening
              ? 'bg-red-500 text-white border-red-600 animate-pulse'
              : 'border-slate-200 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700'
          }`}
          title={isListening ? 'Itigil ang pakikinig' : 'Magsalita gamit ang mikropono'}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Text Input */}
        <input
          id="chat-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          placeholder={`Magtanong ukol sa pananim, abono, o peste sa ${selectedProvince}...`}
          className="flex-1 text-xs sm:text-sm p-2.5 sm:p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50"
        />

        {/* Send Button */}
        <button
          id="send-message-btn"
          disabled={!inputValue.trim() || isLoading}
          onClick={() => handleSendMessage()}
          className="p-2.5 sm:px-4 sm:py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all shrink-0 active:scale-95"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline text-xs">Ipadala</span>
        </button>
      </div>
    </div>
  );
};
