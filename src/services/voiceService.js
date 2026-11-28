// Rock-Solid Voice Service: Single-Voice Strict Mutual Exclusion (Zero Double-Voice)
// Locked exclusively to Sarah (Smooth, Warm, Polite Female Voice - EXAVITQu4vr4xnSDxMaL)

const DEFAULT_ELEVEN_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY || (typeof window !== 'undefined' ? localStorage.getItem('elevenlabs_api_key') : '') || '';
const FEMALE_VOICE_ID = import.meta.env.VITE_ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL"; // Sarah (Smooth, calm, polite female Indian-compatible voice)

class VoiceService {
  constructor() {
    this.apiKey = DEFAULT_ELEVEN_API_KEY;
    this.voiceId = FEMALE_VOICE_ID;
    
    // Initialize voice preferences
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('elevenlabs_voice_id', FEMALE_VOICE_ID);
        if (DEFAULT_ELEVEN_API_KEY) {
          localStorage.setItem('elevenlabs_api_key', DEFAULT_ELEVEN_API_KEY);
        }
      } catch (e) {}
    }

    this.recognition = null;
    this.isListening = false;
    this.currentAudio = null;
    this.audioCtx = null;
    this.activeSource = null;
    this.speechCounter = 0;
    this.isSpeaking = false;

    if (typeof window !== 'undefined') {
      this.initMobileAudioUnlock();
    }
  }

  // Mobile audio unlocking on first user interaction
  initMobileAudioUnlock() {
    const unlockHandler = () => {
      this.unlockMobileAudio();
    };

    window.addEventListener('touchstart', unlockHandler, { passive: true, once: true });
    window.addEventListener('touchend', unlockHandler, { passive: true, once: true });
    window.addEventListener('pointerdown', unlockHandler, { passive: true, once: true });
    window.addEventListener('click', unlockHandler, { passive: true, once: true });
  }

  unlockMobileAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!this.audioCtx) {
          this.audioCtx = new AudioCtx();
        }
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume().catch(() => {});
        }
      }
    } catch (e) {
      console.warn('Audio unlock notice:', e);
    }
  }

  isUnlocked() {
    return !!(this.audioCtx && this.audioCtx.state === 'running');
  }

  setApiKey(key) {
    this.apiKey = (key || DEFAULT_ELEVEN_API_KEY).trim();
    localStorage.setItem('elevenlabs_api_key', this.apiKey);
  }

  getApiKey() {
    return this.apiKey || DEFAULT_ELEVEN_API_KEY;
  }

  setVoiceId(id) {
    this.voiceId = (id || FEMALE_VOICE_ID).trim();
    localStorage.setItem('elevenlabs_voice_id', this.voiceId);
  }

  // Speech Recognition with Insecure Context & HTTP graceful fallback
  async startListening(onResult, onError, onInterim) {
    this.stopSpeaking();
    this.unlockMobileAudio();

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      onError?.('not-supported');
      return;
    }

    this.stopListening();

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-IN';
      this.recognition.maxAlternatives = 1;

      let finalTranscript = '';

      this.recognition.onstart = () => {
        this.isListening = true;
      };

      this.recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (interim && onInterim) {
          onInterim(interim);
        }
      };

      this.recognition.onerror = (event) => {
        console.warn('SpeechRecognition error:', event.error);
        this.isListening = false;
        onError?.(event.error);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (finalTranscript.trim()) {
          onResult(finalTranscript.trim());
        }
      };

      this.recognition.start();
    } catch (e) {
      this.isListening = false;
      onError?.(e.message || 'mic-error');
    }
  }

  stopListening() {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (e) {}
      this.recognition = null;
    }
    this.isListening = false;
  }

  // Absolutely stop ALL active sounds immediately (guarantees zero overlap)
  stopSpeaking() {
    // 1. Invalidate any in-flight async speech requests
    this.speechCounter++;

    // 2. Stop Web Audio API buffer source
    if (this.activeSource) {
      try {
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch (e) {}
      this.activeSource = null;
    }

    // 3. Stop HTML5 Audio element
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.src = '';
      } catch (e) {}
      this.currentAudio = null;
    }

    // 4. Force-kill browser speech synthesis
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }

    this.isSpeaking = false;
  }

  // Speak strictly ONE smooth female voice at a time (Sarah - ElevenLabs Multilingual v2)
  async speak(text, onStart, onEnd) {
    if (!text || !text.trim()) return;

    // Immediately kill any currently playing voice (prevents double voice!)
    this.stopSpeaking();
    this.unlockMobileAudio();

    // Assign unique atomic speech request ID
    const myRequestId = ++this.speechCounter;

    this.isSpeaking = true;
    onStart?.();

    const activeKey = this.getApiKey();

    try {
      // Fetch audio from ElevenLabs (Sarah - Smooth Female Voice)
      const audioBufferData = await this.fetchElevenLabsTTS(text, activeKey);

      // If a newer speech request was made while fetching, DROP this stale audio!
      if (myRequestId !== this.speechCounter) {
        return;
      }

      // Play via Web Audio API (Autoplay-proof & ultra-low latency)
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!this.audioCtx) {
          this.audioCtx = new AudioCtx();
        }
        if (this.audioCtx.state === 'suspended') {
          await this.audioCtx.resume();
        }

        // Verify again before starting playback
        if (myRequestId !== this.speechCounter) return;

        const decoded = await this.audioCtx.decodeAudioData(audioBufferData.slice(0));
        
        if (myRequestId !== this.speechCounter) return;

        const source = this.audioCtx.createBufferSource();
        source.buffer = decoded;
        source.connect(this.audioCtx.destination);
        
        this.activeSource = source;

        source.onended = () => {
          if (myRequestId === this.speechCounter) {
            this.activeSource = null;
            this.isSpeaking = false;
            onEnd?.();
          }
        };

        source.start(0);
        return;
      }

      // Fallback to HTML Audio if AudioContext not available
      const blob = new Blob([audioBufferData], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      this.currentAudio = audio;

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        if (myRequestId === this.speechCounter) {
          this.currentAudio = null;
          this.isSpeaking = false;
          onEnd?.();
        }
      };

      await audio.play();

    } catch (err) {
      console.warn('ElevenLabs API fetch notice:', err);
      // NEVER trigger browser speech synthesis fallback here!
      // This completely eliminates any unwanted male browser speech overlay!
      this.isSpeaking = false;
      onEnd?.();
    }
  }

  // Fetch ElevenLabs with optimized smoothness & stability settings for Sarah
  async fetchElevenLabsTTS(text, apiKey) {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${FEMALE_VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.55,       // Smooth, steady, calm female cadence
          similarity_boost: 0.85, // High clarity & warmth
          style: 0.15,            // Gentle conversational touch
          use_speaker_boost: true
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`ElevenLabs error (${response.status}): ${errText}`);
    }

    return await response.arrayBuffer();
  }

  playPaytmChime(amount, onDone) {
    const text = `Paytm par ${amount} rupaye prapt hue!`;
    this.speak(text, null, onDone);
  }
}

export const voiceService = new VoiceService();
