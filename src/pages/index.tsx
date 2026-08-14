// AnluwagiFarm — Main Chat UI
// Mobile-first, Filipino language interface

import { useState, useRef, useEffect } from "react";

interface FarmerProfile {
  province: string;
  crop: string;
  language: "tagalog" | "bisaya";
  channel: "app" | "sms";
}

interface Message {
  role: "user" | "assistant";
  content: string;
  weatherAlert?: string;
  priceUpdate?: string;
}

const PROVINCES = [
  "Batangas", "Bukidnon", "Cebu", "Davao", "Isabela",
  "Laguna", "Nueva Ecija", "Pampanga", "South Cotabato", "Ilocos Norte",
];

const CROPS = ["mais", "palay", "kamatis", "ampalaya", "sibuyas"];

export default function AnluwagiFarm() {
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [onboarding, setOnboarding] = useState({ province: "", crop: "", language: "tagalog" as const });
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleOnboard = () => {
    if (!onboarding.province || !onboarding.crop) return;
    setProfile({ ...onboarding, channel: "app" });
    setMessages([{
      role: "assistant",
      content: `Maligayang pagdating sa AnluwagiFarm! 🌾\n\nNagre-register kita bilang magsasaka sa ${onboarding.province}, nagtatanim ng ${onboarding.crop}.\n\nAno ang gusto mong malaman ngayon? Tanungin mo ako tungkol sa iyong pananim, panahon, o presyo sa palengke.`,
    }]);
  };

  const sendMessage = async () => {
    if (!input.trim() || !profile || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          farmerProfile: profile,
          conversationHistory: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          weatherAlert: data.weatherAlert,
          priceUpdate: data.priceUpdate,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Pasensya na, may problema sa koneksyon. Subukan ulit." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Onboarding Screen
  if (!profile) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="text-5xl mb-2">🌾</div>
            <h1 className="text-2xl font-bold text-green-800">AnluwagiFarm</h1>
            <p className="text-gray-500 text-sm mt-1">Ang AI na kapitbahay ng magsasaka</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Probinsya mo</label>
              <select
                className="w-full border rounded-lg p-3 text-gray-800 bg-white"
                value={onboarding.province}
                onChange={(e) => setOnboarding((p) => ({ ...p, province: e.target.value }))}
              >
                <option value="">Piliin ang probinsya...</option>
                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pangunahing pananim</label>
              <select
                className="w-full border rounded-lg p-3 text-gray-800 bg-white"
                value={onboarding.crop}
                onChange={(e) => setOnboarding((p) => ({ ...p, crop: e.target.value }))}
              >
                <option value="">Piliin ang pananim...</option>
                {CROPS.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Wika</label>
              <div className="flex gap-2">
                {(["tagalog", "bisaya"] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setOnboarding((p) => ({ ...p, language: lang }))}
                    className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                      onboarding.language === lang
                        ? "bg-green-600 text-white border-green-600"
                        : "bg-white text-gray-600 border-gray-300"
                    }`}
                  >
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleOnboard}
              disabled={!onboarding.province || !onboarding.crop}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold text-lg disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Magsimula →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Chat Screen
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <div className="bg-green-700 text-white px-4 py-3 flex items-center gap-3">
        <span className="text-2xl">🌾</span>
        <div>
          <div className="font-semibold">AnluwagiFarm</div>
          <div className="text-xs text-green-200">{profile.province} · {profile.crop}</div>
        </div>
      </div>

      {/* Quick question chips */}
      <div className="flex gap-2 px-3 py-2 overflow-x-auto bg-white border-b">
        {[
          "Ano ang itatanim ngayon?",
          "Magkano ang " + profile.crop + "?",
          "Ano ang panahon bukas?",
          "May peste ba ngayon?",
        ].map((q) => (
          <button
            key={q}
            onClick={() => setInput(q)}
            className="flex-shrink-0 text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-3 py-1"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] ${msg.role === "user" ? "order-1" : ""}`}>
              {msg.role === "assistant" && <div className="text-lg mb-1">🌾</div>}
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-green-600 text-white rounded-tr-sm"
                    : "bg-white text-gray-800 shadow-sm rounded-tl-sm"
                }`}
              >
                {msg.content}
              </div>

              {/* Weather alert */}
              {msg.weatherAlert && (
                <div className="mt-2 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs text-blue-800">
                  🌧️ {msg.weatherAlert}
                </div>
              )}

              {/* Price update */}
              {msg.priceUpdate && (
                <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded-xl px-3 py-2 text-xs text-yellow-800">
                  💰 {msg.priceUpdate}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t px-3 py-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Tanungin si AnluwagiFarm..."
          className="flex-1 border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
        />
        <button
          onClick={sendMessage}
          disabled={!input.trim() || loading}
          className="bg-green-600 text-white rounded-xl px-4 py-2 font-medium text-sm disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </div>
  );
}
