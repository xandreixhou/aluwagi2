// Voice Speech and Audio Synthesis Utility

let currentUtterance: SpeechSynthesisUtterance | null = null;

export function speakText(text: string, lang: 'tl' | 'ceb' | 'ilo' | 'en' = 'tl'): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser.');
      resolve();
      return;
    }

    // Stop any ongoing speech
    window.speechSynthesis.cancel();

    // Strip markdown formatting for cleaner speech
    const cleanText = text
      .replace(/[#*`_~]/g, '')
      .replace(/https?:\/\/[^\s]+/g, '')
      .replace(/[\n\r]+/g, '. ')
      .trim();

    if (!cleanText) {
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    currentUtterance = utterance;

    // Set voice and language
    const voices = window.speechSynthesis.getVoices();
    // Try to find a Filipino/Tagalog voice or Indonesian/Malay (similar phonetics) or default
    const filipinoVoice = voices.find(v => v.lang.includes('fil') || v.lang.includes('tl') || v.name.toLowerCase().includes('filipino'));
    const indonesianVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ms'));
    const englishVoice = voices.find(v => v.lang.includes('en-PH') || v.lang.includes('en-US'));

    if (lang === 'en') {
      utterance.lang = 'en-US';
      if (englishVoice) utterance.voice = englishVoice;
    } else {
      if (filipinoVoice) {
        utterance.voice = filipinoVoice;
        utterance.lang = 'fil-PH';
      } else if (indonesianVoice) {
        utterance.voice = indonesianVoice;
        utterance.lang = 'id-ID';
      } else {
        utterance.lang = 'fil-PH';
      }
    }

    utterance.rate = 0.92; // slightly slower for maximum clarity in rural farm settings
    utterance.pitch = 1.0;

    utterance.onend = () => {
      currentUtterance = null;
      resolve();
    };

    utterance.onerror = (e) => {
      console.warn('Speech error:', e);
      currentUtterance = null;
      resolve();
    };

    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  currentUtterance = null;
}

export function isSpeaking(): boolean {
  return 'speechSynthesis' in window && window.speechSynthesis.speaking;
}
