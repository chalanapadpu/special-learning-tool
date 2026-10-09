/**
 * BrightSteps Speech Synthesis Engine
 * Provides clear, friendly, and adjustable text-to-speech for all visual cards,
 * instructions, and AAC messages.
 */

class SpeechEngine {
  constructor() {
    this.synth = window.speechSynthesis || null;
    this.voices = [];
    this.selectedVoice = null;
    this.rate = 0.85; // slightly slower for enhanced comprehension
    this.pitch = 1.05; // warm, friendly tone
    this.volume = 1.0;
    this.isMuted = false;
    this.isSpeaking = false;

    this.initVoices();
  }

  initVoices() {
    if (!this.synth) return;

    const populateVoices = () => {
      this.voices = this.synth.getVoices();
      // Prefer clear natural English voices
      const preferred = this.voices.find(v => 
        (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Jenny') || v.name.includes('Zira')) &&
        v.lang.startsWith('en')
      );
      this.selectedVoice = preferred || this.voices.find(v => v.lang.startsWith('en')) || this.voices[0] || null;
    };

    populateVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = populateVoices;
    }
  }

  speak(text, onEndCallback = null) {
    if (this.isMuted || !this.synth || !text) {
      if (onEndCallback) onEndCallback();
      return;
    }

    // Cancel any ongoing speech to prevent confusing audio queues
    this.synth.cancel();

    // Clean up text
    const cleanText = text.trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = this.rate;
    utterance.pitch = this.pitch;
    utterance.volume = this.volume;

    if (this.selectedVoice) {
      utterance.voice = this.selectedVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      document.body.classList.add('tts-speaking');
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      document.body.classList.remove('tts-speaking');
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      this.isSpeaking = false;
      document.body.classList.remove('tts-speaking');
      if (onEndCallback) onEndCallback();
    };

    this.synth.speak(utterance);
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
      document.body.classList.remove('tts-speaking');
    }
  }

  setRate(val) {
    this.rate = Math.max(0.5, Math.min(1.5, parseFloat(val) || 0.85));
  }

  setPitch(val) {
    this.pitch = Math.max(0.5, Math.min(1.5, parseFloat(val) || 1.0));
  }

  setVoice(voiceURI) {
    const found = this.voices.find(v => v.voiceURI === voiceURI);
    if (found) {
      this.selectedVoice = found;
    }
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (muted) {
      this.stop();
    }
  }
}

// Global speech engine singleton
window.speechEngine = new SpeechEngine();
