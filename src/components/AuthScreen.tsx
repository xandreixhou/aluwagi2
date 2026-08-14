import React, { useState } from 'react';
import { SupportedLanguage, ProvinceLocation } from '../types';
import { Sprout, UserPlus, LogIn, MapPin, Phone, Lock, Loader2 } from 'lucide-react';

interface AuthScreenProps {
  provinces: ProvinceLocation[];
  onLogin: (user: any) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ provinces, onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [province, setProvince] = useState('Batangas');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('tl');
  const [primaryCrop, setPrimaryCrop] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = mode === 'register'
        ? { fullName, phoneNumber, password, province, preferredLanguage, primaryCrop }
        : { phoneNumber, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'May nangyaring problema. Subukang muli.');
        return;
      }

      onLogin(data.user);
    } catch (err) {
      setError('Hindi makakonekta sa server. Suriin ang internet connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-400 text-emerald-950 flex items-center justify-center text-3xl mx-auto shadow-lg">
            🌾
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-4 tracking-tight">
            Anluwagi<span className="text-amber-400">Farm</span>
          </h1>
          <p className="text-emerald-200 text-sm mt-1">
            Ang AI na kapitbahay ng magsasaka
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border border-emerald-100">
          {/* Mode Toggle */}
          <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === 'login' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Mag-login</span>
            </button>
            <button
              onClick={() => { setMode('register'); setError(null); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === 'register' ? 'bg-emerald-700 text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Gumawa ng Account</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 font-medium">
              ⚠️ {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Buong Pangalan
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Juan dela Cruz"
                    required
                    className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    <MapPin className="w-3 h-3 inline mr-1 text-emerald-600" />
                    Probinsya
                  </label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50 cursor-pointer"
                  >
                    {provinces.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name} ({p.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Pangunahing Pananim (Opsyonal)
                  </label>
                  <input
                    type="text"
                    value={primaryCrop}
                    onChange={(e) => setPrimaryCrop(e.target.value)}
                    placeholder="Hal. Mais, Palay, Talong"
                    className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Wikang Gusto
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
                    className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50 cursor-pointer"
                  >
                    <option value="tl">Tagalog / Filipino</option>
                    <option value="ceb">Bisaya / Cebuano</option>
                    <option value="ilo">Ilokano</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                <Phone className="w-3 h-3 inline mr-1 text-emerald-600" />
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+639171234567"
                required
                className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                <Lock className="w-3 h-3 inline mr-1 text-emerald-600" />
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={4}
                className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50"
              />
              {mode === 'register' && (
                <p className="text-[11px] text-slate-400 mt-1">Minimum 4 na karakter</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{mode === 'register' ? 'Ginagawa ang account...' : 'Naglo-login...'}</span>
                </>
              ) : (
                <>
                  {mode === 'register' ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                  <span>{mode === 'register' ? 'Gumawa ng Account' : 'Mag-login'}</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Toggle */}
          <p className="text-center text-xs text-slate-500 mt-5">
            {mode === 'login' ? (
              <>
                Wala pa kang account?{' '}
                <button onClick={() => { setMode('register'); setError(null); }} className="text-emerald-700 font-bold hover:underline">
                  Mag-register
                </button>
              </>
            ) : (
              <>
                May account ka na?{' '}
                <button onClick={() => { setMode('login'); setError(null); }} className="text-emerald-700 font-bold hover:underline">
                  Mag-login
                </button>
              </>
            )}
          </p>
        </div>

        {/* Skip for demo */}
        <div className="text-center">
          <button
            onClick={() => onLogin(null)}
            className="text-emerald-300 hover:text-white text-xs underline underline-offset-2 transition-colors"
          >
            Magpatuloy nang walang account (Demo Mode)
          </button>
        </div>
      </div>
    </div>
  );
};
