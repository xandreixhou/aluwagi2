import React, { useState, useRef } from 'react';
import { PestDiagnosisResult, SupportedLanguage } from '../types';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  Leaf, 
  RotateCcw, 
  ArrowRight,
  Info,
  Loader2
} from 'lucide-react';

interface CropScannerProps {
  language: SupportedLanguage;
  onSendToChat?: (text: string) => void;
}

const sampleCases = [
  {
    name: 'Mais na may Fall Armyworm (Harabas)',
    crop: 'Mais',
    description: 'Butas-butas na dahon na may maitim at maduming frass sa ubod',
    imageUrl: 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=600&q=80',
    notes: 'May uod na sumisira sa ubod ng mais sa Batangas bukid.'
  },
  {
    name: 'Talong na may Fruit & Shoot Borer',
    crop: 'Talong',
    description: 'Nalalantang talbos at may butas ang bunga',
    imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    notes: 'Nalalanta ang mga talbos ng talong kahit maulan.'
  },
  {
    name: 'Palay na may Bacterial Leaf Blight',
    crop: 'Palay',
    description: 'Naninilaw at natutuyong gilid ng dahon na parang sunog',
    imageUrl: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=600&q=80',
    notes: 'Naninilaw at natutuyo ang dulo ng dahon ng palay sa Nueva Ecija.'
  }
];

export const CropScannerModal: React.FC<CropScannerProps> = ({ language, onSendToChat }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<PestDiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setDiagnosis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectSample = async (sample: typeof sampleCases[0]) => {
    setNotes(sample.notes);
    setError(null);
    setIsDiagnosing(true);
    setSelectedImage(sample.imageUrl);

    try {
      // Fetch the sample image and convert to base64 for real Gemini Vision processing
      const response = await fetch(sample.imageUrl);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        await runDiagnosis(base64data, sample.notes);
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      // fallback
      await runDiagnosis(sample.imageUrl, sample.notes);
    }
  };

  const runDiagnosis = async (imageData: string, customNotes?: string) => {
    setIsDiagnosing(true);
    setError(null);

    try {
      const res = await fetch('/api/diagnose-crop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: imageData,
          mimeType: 'image/jpeg',
          notes: customNotes || notes,
          language
        })
      });

      if (!res.ok) {
        throw new Error('Diagnosis failed');
      }

      const data = await res.json();
      setDiagnosis(data);
    } catch (err: any) {
      console.error(err);
      setError('Hindi natapos ang pagsusuri sa litrato. Pakisubukang muli o gumamit ng ibang litrato.');
    } finally {
      setIsDiagnosing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 rounded-2xl p-5 sm:p-6 text-white shadow-md border border-emerald-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/80 text-amber-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini AI Multimodal Vision</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Suri-Peste: Litratuhan ang Sakit o Peste sa Pananim
            </h2>
            <p className="text-emerald-100 text-sm mt-1 max-w-2xl">
              Kumuha o mag-upload ng malinaw na litrato ng dahon, bunga, o uod. Agad tutukuyin ng AI ang uri ng sakit, antas ng pinsala, at mga organikong lunas (FPJ, abo, neem) na abot-kaya sa bukid.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Upload & Camera Box */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 text-base mb-3 flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-600" />
              <span>Litrato ng Halaman</span>
            </h3>

            {selectedImage ? (
              <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-300 aspect-4/3 flex items-center justify-center group">
                <img 
                  src={selectedImage} 
                  alt="Crop preview" 
                  className="w-full h-full object-contain"
                />
                <button
                  onClick={() => {
                    setSelectedImage(null);
                    setDiagnosis(null);
                  }}
                  className="absolute top-3 right-3 bg-black/70 hover:bg-black text-white p-2 rounded-full text-xs flex items-center gap-1 backdrop-blur-sm transition-transform active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Palitan</span>
                </button>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-emerald-300 hover:border-emerald-500 rounded-xl p-8 text-center bg-emerald-50/50 hover:bg-emerald-50 cursor-pointer transition-colors"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-7 h-7" />
                </div>
                <p className="font-semibold text-slate-800 text-sm">
                  Pindutin upang mag-upload ng litrato
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Suportado ang JPG, PNG, WEBP mula sa cellphone camera
                </p>
              </div>
            )}

            {/* Farmer Notes Input */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Karagdagang detalye o sintomas na napapansin (Opsyonal):
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Halimbawa: May nakitang maliliit na uod sa ubod ng mais pagkatapos ng 2 araw na ulan..."
                rows={2}
                className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50"
              />
            </div>

            {/* Run Diagnosis Button */}
            {selectedImage && (
              <button
                id="run-diagnosis-btn"
                disabled={isDiagnosing}
                onClick={() => runDiagnosis(selectedImage)}
                className="w-full mt-4 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isDiagnosing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>Sinusuri ng Gemini Vision...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Suriin ang Litrato Ngayon</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Quick Demo Test Samples */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-600" />
              <span>O pumili ng halimbawang kaso sa bukid:</span>
            </h4>
            <div className="space-y-2">
              {sampleCases.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSample(sample)}
                  className="w-full text-left p-2.5 bg-white hover:bg-emerald-50/80 border border-slate-200 hover:border-emerald-300 rounded-xl transition-all flex items-center justify-between text-xs group"
                >
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={sample.imageUrl} 
                      alt={sample.crop} 
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                    />
                    <div>
                      <p className="font-bold text-slate-800 group-hover:text-emerald-700">
                        {sample.name}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-1">
                        {sample.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Diagnostic Results */}
        <div className="lg:col-span-7">
          {isDiagnosing ? (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 shadow-sm text-center flex flex-col items-center justify-center min-h-[420px]">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4 animate-pulse">
                <Leaf className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-800">
                Sinusuri ang litrato ng pananim...
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Kinikilala ang pinsala, insekto, o fungal pathogen batay sa mga pamantayan ng Philippine Agriculture & IPM.
              </p>
            </div>
          ) : diagnosis ? (
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-emerald-200 shadow-sm space-y-5 animate-fadeIn">
              {/* Header Badge */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      {diagnosis.severity}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      Tiwala ng AI: {diagnosis.confidenceScore}%
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mt-2">
                    {diagnosis.pestOrDiseaseName}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Apektadong Pananim: <span className="text-emerald-700 font-bold">{diagnosis.cropAffected}</span>
                  </p>
                </div>

                {onSendToChat && (
                  <button
                    onClick={() => onSendToChat(`May nakita akong ${diagnosis.pestOrDiseaseName} sa aking ${diagnosis.cropAffected}. Ano ang detalyadong hakbang na dapat kong gawin?`)}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs rounded-lg border border-emerald-200 flex items-center gap-1.5 transition-colors"
                  >
                    <span>Itanong sa AI Chat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Immediate First-Aid Actions */}
              <div className="bg-amber-50/80 rounded-xl p-4 border border-amber-200">
                <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  <span>Unang Hakbang na Dapat Gawin Agad (24-48 Oras):</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-amber-950">
                  {diagnosis.immediateAction.map((act, i) => (
                    <li key={i} className="flex items-start gap-2 font-medium">
                      <span className="w-4 h-4 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Natural Organic Remedies (Concoctions) */}
              <div className="bg-emerald-50/70 rounded-xl p-4 border border-emerald-200">
                <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-emerald-700" />
                  <span>Likas at Organikong Lunas (Abot-Kaya sa Bukid):</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-emerald-950">
                  {diagnosis.organicRemedies.map((rem, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{rem}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Chemical IPM Option & Prevention */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <h5 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wide">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>Gabay sa DA / IPM Chemical Option</span>
                  </h5>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    {diagnosis.chemicalIPMOption}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <h5 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1 text-[11px] uppercase tracking-wide">
                    <Info className="w-3.5 h-3.5 text-purple-600" />
                    <span>Panganib sa Dami ng Ani</span>
                  </h5>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    {diagnosis.estimatedYieldLossRisk}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center flex flex-col items-center justify-center min-h-[420px]">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                <Camera className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-slate-700">
                Wala pang napipiling litrato
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Mag-upload ng litrato sa kaliwa o pumili ng isa sa mga halimbawang kaso upang makita ang AI diagnostic report.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
