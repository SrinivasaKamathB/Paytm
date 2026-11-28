import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import { 
  Mic, MicOff, Camera, CheckCircle2, Circle, AlertCircle, Sparkles, 
  ShoppingBag, Volume2, VolumeX, QrCode, Tag, Check, Send, Bot, User, Play, Square, Info,
  PiggyBank, TrendingUp, X, Wallet, ArrowUpRight
} from 'lucide-react';
import { RECIPE_DATABASE, SLATE_OCR_PRESETS } from '../data/mockData';
import { voiceService } from '../services/voiceService';
import { agentEngine } from '../services/agentDialogEngine';
import PaytmLogo from './PaytmLogo';

export default function VoiceCart({ upiId, merchantName, customQrImage, onTriggerSoundbox, externalTrigger }) {
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [items, setItems] = useState([]);
  const [substitutionApplied, setSubstitutionApplied] = useState(false);
  const [bargainApplied, setBargainApplied] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimSpeech, setInterimSpeech] = useState('');
  const [isSpeakingAgent, setIsSpeakingAgent] = useState(false);
  const [activeSpeakingMsgId, setActiveSpeakingMsgId] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [micNotice, setMicNotice] = useState('');
  const [audioEnabled, setAudioEnabled] = useState(false);

  // Paytm Voice Gullak (Micro-Savings) State
  const [gullakEnabled, setGullakEnabled] = useState(true);
  const [gullakAddOn, setGullakAddOn] = useState(15);
  const [showGullakSuccessModal, setShowGullakSuccessModal] = useState(false);
  const [lastSavedGullakAmount, setLastSavedGullakAmount] = useState(15);
  const [currentGullakTotal, setCurrentGullakTotal] = useState(() => {
    const saved = localStorage.getItem('gullak_total');
    return saved ? parseInt(saved, 10) : 2465;
  });
  
  // Interactive Life Companion Stream
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'agent',
      text: 'Namaste aadarniya sir! Main Aanya hoon, aapki apni sahayika aur saathi. Aapka din kaisa guzar raha hai sir? Agar koi dish, budget ya servings plan karni ho (jaise "budget 1000 me 5 logon ke liye Biryani"), bas boliye — main sab tayyar kar doongi!',
      suggestions: ['5 logon ke liye Biryani budget 1000', 'Aaj bohot thak gaya hoon', 'Paneer Butter Masala']
    }
  ]);

  const [isSniffingPrices, setIsSniffingPrices] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showOcrModal, setShowOcrModal] = useState(false);
  const [selectedOcrPreset, setSelectedOcrPreset] = useState(SLATE_OCR_PRESETS[0]);
  const [ocrSuccess, setOcrSuccess] = useState(false);

  const chatContainerRef = useRef(null);

  // Auto-scroll ONLY inside the chat container (prevents page from jumping down!)
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, interimSpeech]);

  // Check audio unlock state
  useEffect(() => {
    const checkAudio = () => {
      if (voiceService.isUnlocked()) {
        setAudioEnabled(true);
      }
    };
    checkAudio();
    const interval = setInterval(checkAudio, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle external search query or scan trigger from CustomerApp top/bottom bars
  useEffect(() => {
    if (externalTrigger && externalTrigger.text) {
      handleUserMessage(externalTrigger.text);
    }
    if (externalTrigger && externalTrigger.action === 'OPEN_QR') {
      setShowQrModal(true);
    }
  }, [externalTrigger]);

  // Sync items when recipe changes
  useEffect(() => {
    if (selectedRecipe) {
      setItems(selectedRecipe.items);
      setSubstitutionApplied(false);
      setBargainApplied(false);
    } else {
      setItems([]);
    }
  }, [selectedRecipe]);

  // Calculate bill: only include items not in pantry
  const activeItems = items.filter(it => !it.inPantry);
  const rawTotal = activeItems.reduce((sum, it) => sum + it.price, 0);
  const subDiscount = (selectedRecipe && substitutionApplied) ? selectedRecipe.substitution.savings : 0;
  const bargainDiscount = bargainApplied ? 10 : 0;
  const finalTotal = selectedRecipe ? Math.max(10, rawTotal - subDiscount - bargainDiscount) : 0;
  const gullakContribution = (selectedRecipe && gullakEnabled) ? gullakAddOn : 0;
  const totalUpiDebit = finalTotal + gullakContribution;

  // Generate UPI QR Code URL
  useEffect(() => {
    if (showQrModal && selectedRecipe) {
      const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(merchantName)}&am=${finalTotal}&cu=INR&tn=Paytm_VoiceCart_${selectedRecipe.id}`;
      QRCode.toDataURL(upiUrl, { width: 320, margin: 2, color: { dark: '#002970', light: '#FFFFFF' } })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error('QR generation error:', err));
    }
  }, [showQrModal, finalTotal, upiId, merchantName, selectedRecipe]);

  // One-tap Audio Enabler for Mobile
  const enableMobileAudio = () => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setIsSpeakingAgent(true);
    voiceService.speak(
      'Namaste sir! Main Aanya hoon. Paytm VoiceCart audio sakriya ho gaya hai. Main aapki sewa ke liye taiyar hoon.',
      null,
      () => setIsSpeakingAgent(false)
    );
  };

  // Play specific message audio on demand with animated wave
  const playMessageAudio = (msgId, text) => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);

    if (activeSpeakingMsgId === msgId && isSpeakingAgent) {
      voiceService.stopSpeaking();
      setIsSpeakingAgent(false);
      setActiveSpeakingMsgId(null);
      return;
    }

    setIsSpeakingAgent(true);
    setActiveSpeakingMsgId(msgId);

    voiceService.speak(
      text,
      () => {
        setIsSpeakingAgent(true);
        setActiveSpeakingMsgId(msgId);
      },
      () => {
        setIsSpeakingAgent(false);
        setActiveSpeakingMsgId(null);
      }
    );
  };

  // Voice Input via Mobile-Friendly SpeechRecognition
  const handleVoiceInput = () => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setMicNotice('');

    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      setInterimSpeech('');
      return;
    }

    setIsListening(true);
    setInterimSpeech('Sun raha hoon... Kripya boliye sir');

    voiceService.startListening(
      (transcript) => {
        setIsListening(false);
        setInterimSpeech('');
        handleUserMessage(transcript);
      },
      (err) => {
        setIsListening(false);
        setInterimSpeech('');
        console.warn('SpeechRecognition info:', err);
        if (err === 'not-allowed' || err === 'not-supported') {
          if (window.location.protocol !== 'https:') {
            setMicNotice('Tip: Mobile Chrome requires HTTPS for live mic. Click to switch to HTTPS or tap any chip below!');
          } else {
            setMicNotice('Tip: Microphone permission was denied. Tap the lock icon in the browser address bar to Allow Mic.');
          }
        }
      },
      (interim) => {
        setInterimSpeech(interim);
      }
    );
  };

  // Conversational Decision Engine (Dynamic, Respectful, Emotion-Driven)
  const handleUserMessage = (userText) => {
    if (!userText.trim()) return;

    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setMicNotice('');

    // Add user message to chat stream
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: userText
    };
    setMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      // Process through dynamic dialogue engine
      const context = {
        cartItems: items,
        finalTotal,
        selectedRecipe,
        pantryDeducted: items.some(it => it.inPantry),
        substitutionApplied,
        bargainApplied
      };

      const result = agentEngine.processMessage(userText, context);

      // Execute associated UI action if triggered
      if (result.action) {
        if (result.action.type === 'SET_CUSTOM_RECIPE') {
          setSelectedRecipe(result.action.recipe);
          setItems(result.action.recipe.items);
        } else if (result.action.type === 'SELECT_RECIPE') {
          const found = RECIPE_DATABASE.find(r => r.id === result.action.recipeId);
          if (found) setSelectedRecipe(found);
        } else if (result.action.type === 'DEDUCT_PANTRY') {
          setItems(prev => prev.map((item, idx) => idx === 0 ? { ...item, inPantry: true } : item));
        } else if (result.action.type === 'APPLY_SWAP') {
          setSubstitutionApplied(true);
        } else if (result.action.type === 'APPLY_BARGAIN_AND_SHOW_QR') {
          setBargainApplied(true);
          setShowQrModal(true);
        } else if (result.action.type === 'SHOW_QR') {
          setShowQrModal(true);
        }
      }

      // Add agent reply to chat stream
      const agentMsgId = Date.now() + 1;
      const agentMsg = {
        id: agentMsgId,
        sender: 'agent',
        emotion: result.emotion,
        text: result.reply,
        suggestions: result.suggestions
      };
      setMessages(prev => [...prev, agentMsg]);

      // Automatically speak reply via ElevenLabs Web Audio API
      setIsSpeakingAgent(true);
      setActiveSpeakingMsgId(agentMsgId);

      voiceService.speak(
        result.reply,
        () => {
          setIsSpeakingAgent(true);
          setActiveSpeakingMsgId(agentMsgId);
        },
        () => {
          setIsSpeakingAgent(false);
          setActiveSpeakingMsgId(null);
        }
      );
    }, 250);
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const txt = textInput;
    setTextInput('');
    handleUserMessage(txt);
  };

  // Toggle pantry state manually
  const togglePantry = (itemId) => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const nextState = !item.inPantry;
        if (nextState) {
          voiceService.speak(`Aadarniya sir, ${item.name} ko kitchen pantry se match karke bill se hata diya gaya hai.`);
        }
        return { ...item, inPantry: nextState };
      }
      return item;
    }));
  };

  // Toggle item purchased check
  const togglePurchased = (itemId) => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, checked: !item.checked } : item
    ));
  };

  // Simulate Acoustic Price Sniffing
  const triggerPriceSniffing = () => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setIsSniffingPrices(true);
    voiceService.speak('Acoustic Price Sniffing sakriya hai. Dukandar dwara bole ja rahe daam aur wazan sune ja rahe hain...');

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < items.length) {
        setItems(prev => prev.map((item, i) => i === idx ? { ...item, checked: true } : item));
        idx++;
      } else {
        clearInterval(interval);
        setIsSniffingPrices(false);
        voiceService.speak('Sabhi samagri ka hisab verify ho gaya hai sir! Kirana bill poori tarah match hai.');
      }
    }, 900);
  };

  // 1-Second Slate OCR Scanner Execution
  const runSlateOcr = (preset) => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setSelectedOcrPreset(preset);
    setOcrSuccess(false);

    setTimeout(() => {
      setOcrSuccess(true);
      setItems(prev => prev.map(item => {
        const match = preset.extractedRates.find(r => r.name.toLowerCase().includes(item.name.toLowerCase().slice(0, 5)));
        if (match) {
          return { ...item, price: match.detectedPrice, ocrDetected: true };
        }
        return item;
      }));

      voiceService.speak(`Chalkboard scan safal raha! ${preset.storeName} ke taaza mandi rates aapke cart me sync ho gaye hain sir.`);
    }, 1200);
  };

  // Simulate Payment Confirmation & Broadcast to Laptop Soundbox
  const handlePaymentSuccess = () => {
    voiceService.unlockMobileAudio();
    setAudioEnabled(true);
    setShowQrModal(false);
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });

    // IMPORTANT: Soundbox ONLY announces the merchant's exact bill (Zero confusion for shopkeeper!)
    voiceService.playPaytmChime(finalTotal);
    const recipeTitle = selectedRecipe ? selectedRecipe.title : 'Paytm VoiceCart Grocery';
    onTriggerSoundbox?.(finalTotal, recipeTitle);

    try {
      fetch('/api/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalTotal,
          source: recipeTitle
        })
      }).catch(err => console.log('Sync broadcast note:', err));
    } catch (e) {
      // offline fallback
    }

    // Process Gullak Micro-Savings silently on customer's phone!
    if (gullakEnabled && gullakContribution > 0) {
      const newTotal = currentGullakTotal + gullakContribution;
      localStorage.setItem('gullak_total', newTotal.toString());
      setCurrentGullakTotal(newTotal);
      setLastSavedGullakAmount(gullakContribution);
      window.dispatchEvent(new Event('gullak_updated'));
      setShowGullakSuccessModal(true);

      // Aanya speaks proud, respectful confirmation on customer's phone
      setTimeout(() => {
        setIsSpeakingAgent(true);
        voiceService.speak(
          `Shandar sir! Srinivasa Kamath Stores ko unke poore ₹${finalTotal} prapt ho gaye hain, aur ₹${gullakContribution} bina kisi bojh ke aapke Paytm Gullak me jama ho gaye hain! Aapki kul mahine ki bachat ab ₹${newTotal} ho chuki hai!`,
          null,
          () => setIsSpeakingAgent(false)
        );
      }, 700);
    } else {
      setTimeout(() => {
        setIsSpeakingAgent(true);
        voiceService.speak(
          `Bhugtan safal raha sir! Srinivasa Kamath Stores ko ₹${finalTotal} prapt ho gaye hain.`,
          null,
          () => setIsSpeakingAgent(false)
        );
      }, 700);
    }
  };

  return (
    <div className="space-y-4">

      {/* Mobile Audio Status & One-Tap Unmute Banner */}
      <div 
        onClick={enableMobileAudio}
        className={`px-3.5 py-2.5 rounded-2xl cursor-pointer transition-all flex items-center justify-between shadow-sm border ${
          audioEnabled 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800' 
            : 'bg-amber-500/15 border-amber-500/40 text-amber-900 animate-pulse'
        }`}
      >
        <div className="flex items-center gap-2">
          {audioEnabled ? (
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          ) : (
            <VolumeX className="w-4 h-4 text-amber-600 animate-bounce" />
          )}
          <span className="text-xs font-black">
            {audioEnabled 
              ? '🟢 Aanya Female Voice Active (ElevenLabs Multilingual v2)' 
              : '🔊 Phone Speaker Muted: Tap anywhere here to enable Aanya\'s Voice!'}
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white font-extrabold shadow-xs">
          {audioEnabled ? 'Ready' : 'Tap to Enable'}
        </span>
      </div>

      {/* Interactive Emotion-Driven Conversational Agent Box */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-4 space-y-3">
        
        {/* Agent Persona Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md transition-all ${
              isSpeakingAgent 
                ? 'bg-gradient-to-tr from-pink-500 via-purple-600 to-[#00BAF2] ring-4 ring-purple-400/40 scale-105' 
                : 'bg-gradient-to-tr from-[#002970] via-[#0045B5] to-[#00BAF2] shadow-[#002970]/20'
            }`}>
              <Bot className={`w-6 h-6 ${isSpeakingAgent ? 'text-white animate-spin' : 'text-[#00BAF2]'}`} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-sm text-[#002970]">Aanya</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-50 text-purple-900 font-extrabold border border-pink-200">
                  Smooth Female Voice AI
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">ElevenLabs Multilingual v2 Active</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Volume2 className={`w-4 h-4 ${isSpeakingAgent ? 'text-purple-600 animate-bounce' : 'text-[#00BAF2]'}`} />
            <span className="text-[11px] font-bold text-slate-600">
              {isSpeakingAgent ? 'Speaking...' : 'Listening'}
            </span>
          </div>
        </div>

        {/* Scrollable Conversation Stream (Self-contained scroll) */}
        <div ref={chatContainerRef} className="max-h-64 overflow-y-auto space-y-3 pr-1">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              
              <div className="flex items-start gap-1.5 max-w-[92%]">
                <div className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#002970] text-white font-medium rounded-tr-none shadow-sm'
                    : 'bg-[#F8FAFC] border border-blue-100 text-slate-800 rounded-tl-none font-medium'
                }`}>
                  {msg.text}
                </div>

                {/* Direct Tap to Hear Button on every message (guarantees audio on mobile!) */}
                {msg.sender === 'agent' && (
                  <button
                    onClick={() => playMessageAudio(msg.id, msg.text)}
                    className={`p-2 rounded-2xl transition shrink-0 mt-1 shadow-sm flex items-center gap-1 text-[10px] font-bold ${
                      activeSpeakingMsgId === msg.id && isSpeakingAgent
                        ? 'bg-emerald-500 text-white ring-2 ring-emerald-300 animate-pulse'
                        : 'bg-blue-50 hover:bg-blue-100 text-[#002970] border border-blue-200'
                    }`}
                    title="Tap to hear Aarav speak"
                  >
                    {activeSpeakingMsgId === msg.id && isSpeakingAgent ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span className="hidden sm:inline">Playing</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current text-[#00BAF2]" />
                        <span>Suniye</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Spoken Quick Suggestion Chips */}
              {msg.suggestions && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {msg.suggestions.map((sug, i) => (
                    <button
                      key={i}
                      onClick={() => handleUserMessage(sug)}
                      className="px-3 py-1.5 rounded-xl bg-[#E8F7FD] hover:bg-[#d5f0fc] text-[#002970] text-xs font-bold border border-[#00BAF2]/40 transition shadow-sm active:scale-95"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Live Interim Speech Preview */}
          {interimSpeech && (
            <div className="flex justify-end">
              <div className="p-2.5 rounded-2xl bg-blue-50 text-[#002970] text-xs font-bold italic animate-pulse border border-blue-200">
                🎙️ {interimSpeech}
              </div>
            </div>
          )}
        </div>

        {/* Helpful mic notice if browser restricts HTTP speech */}
        {micNotice && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{micNotice}</span>
            </div>
            <button 
              onClick={() => setMicNotice('')}
              className="p-1 text-amber-700 hover:text-amber-950 font-bold text-xs shrink-0"
              title="Dismiss notice"
            >
              ✕
            </button>
          </div>
        )}

        {/* Big Mobile Voice Mic & Input Bar */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
          {/* Big Tap to Speak Mic */}
          <button
            onClick={handleVoiceInput}
            className={`py-3 px-4 rounded-2xl font-black text-xs flex items-center gap-2 transition-all shadow-md shrink-0 active:scale-95 ${
              isListening
                ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-400/50'
                : 'paytm-gradient-btn text-white hover:brightness-110'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-[#00BAF2]" />}
            <span>{isListening ? 'Stop Mic' : 'Tap to Speak'}</span>
          </button>

          {/* Type Fallback Bar */}
          <form onSubmit={handleTextSubmit} className="flex-1 flex gap-1.5">
            <input
              type="text"
              placeholder="Or type here..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#00BAF2] font-medium"
            />
            <button
              type="submit"
              className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#002970] transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* Live Grocery Cart Table or Empty State Prompt */}
      {selectedRecipe ? (
        <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-[#002970]">{selectedRecipe.title} Cart</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold">
                  {selectedRecipe.servings} Servings
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{selectedRecipe.description}</p>
            </div>

            <button
              onClick={() => setShowOcrModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 text-xs font-bold transition shadow-sm"
            >
              <Camera className="w-3.5 h-3.5 text-purple-600" />
              <span>1-Sec OCR</span>
            </button>
          </div>

          {/* Grocery Items List */}
          <div className="space-y-2">
            {items.map(item => (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  item.inPantry 
                    ? 'bg-slate-50 border-slate-200 opacity-60' 
                    : item.checked
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => togglePurchased(item.id)}
                    className="text-slate-400 hover:text-emerald-600 transition"
                  >
                    {item.checked ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-bold ${item.inPantry ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {item.name}
                      </span>
                      {item.ocrDetected && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-100 text-purple-700 font-bold">
                          OCR Mandi
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500">{item.quantity}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-xs font-extrabold ${item.inPantry ? 'line-through text-slate-400' : 'text-[#002970]'}`}>
                    ₹{item.price}
                  </span>

                  <button
                    onClick={() => togglePantry(item.id)}
                    className={`text-[10px] px-2 py-1 rounded-xl font-bold transition border ${
                      item.inPantry
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {item.inPantry ? 'In Pantry ✓' : '+ In Pantry?'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Missing Item Smart Substitution Card */}
          {selectedRecipe.substitution && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-amber-900 block">
                      Kirana Store Missing: {selectedRecipe.substitution.missingItem}?
                    </span>
                    <span className="text-[11px] text-amber-800 font-medium">
                      Swap for {selectedRecipe.substitution.replacementItem} and save <strong>₹{selectedRecipe.substitution.savings}</strong>!
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    voiceService.unlockMobileAudio();
                    setSubstitutionApplied(!substitutionApplied);
                    if (!substitutionApplied) {
                      voiceService.speak(`Aadarniya sir, ${selectedRecipe.substitution.replacementItem} swap kar diya gaya hai. ₹${selectedRecipe.substitution.savings} ki bachat hui.`);
                    }
                  }}
                  className={`text-xs font-extrabold px-3 py-1.5 rounded-xl transition shadow-xs shrink-0 ${
                    substitutionApplied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                  }`}
                >
                  {substitutionApplied ? 'Swapped ✓' : 'Apply Swap'}
                </button>
              </div>
            </div>
          )}

          {/* Bill Summary Strip */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[11px] text-slate-500 font-medium block">
                Cart Total ({activeItems.length} items)
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black text-[#002970]">₹{finalTotal}</span>
                {(subDiscount > 0 || bargainDiscount > 0) && (
                  <span className="text-xs text-emerald-600 font-bold">
                    (₹{subDiscount + bargainDiscount} saved!)
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                voiceService.unlockMobileAudio();
                setShowQrModal(true);
              }}
              className="paytm-gradient-btn text-white px-5 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-md hover:brightness-110 active:scale-95 transition"
            >
              <QrCode className="w-4 h-4 text-[#00BAF2]" />
              <span>Pay ₹{finalTotal} via Paytm</span>
            </button>
          </div>

        </div>
      ) : (
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#002970] flex items-center justify-center mx-auto text-xl shadow-xs">
            🛒
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-[#002970]">Aapka Grocery Cart Khaali Hai</h4>
            <p className="text-xs text-slate-500 font-medium max-w-xs mx-auto">
              Aanya se baat kijiye ya apna mood batayein — taaza samagri seedha kirana dukaan se aapke cart me jud jayegi!
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-1.5 pt-1">
            <button
              onClick={() => handleUserMessage('5 logon ke liye Biryani budget 1000')}
              className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#002970] text-xs font-bold transition border border-blue-200 active:scale-95"
            >
              "5 logon ke liye Biryani (Budget ₹1000)"
            </button>
            <button
              onClick={() => handleUserMessage('Aaj bohot thak gaya hoon')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-[#002970] text-xs font-bold transition border border-slate-200 active:scale-95"
            >
              "Aaj bohot thak gaya hoon"
            </button>
            <button
              onClick={() => handleUserMessage('Paneer Butter Masala')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-[#002970] text-xs font-bold transition border border-slate-200 active:scale-95"
            >
              "Paneer Butter Masala"
            </button>
          </div>
        </div>
      )}

      {/* Smart Kirana Pricing & Voice Bargain Utilities */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* Acoustic Price Sniffer */}
        <div className="p-3.5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#00BAF2]" />
            <span className="text-xs font-extrabold text-slate-800">Acoustic Sniffer</span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium leading-tight">
            Sniffs rates called by shopkeeper in real-time.
          </p>
          <button
            onClick={triggerPriceSniffing}
            disabled={isSniffingPrices}
            className="w-full py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#002970] font-bold text-xs transition border border-blue-200"
          >
            {isSniffingPrices ? 'Sniffing...' : 'Try Demo'}
          </button>
        </div>

        {/* Voice Bargain */}
        <div className="p-3.5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-extrabold text-slate-800">Voice Bargain</span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium leading-tight">
            Say "Bhaiya round off kar do" for ₹10 off.
          </p>
          <button
            onClick={() => {
              voiceService.unlockMobileAudio();
              setBargainApplied(!bargainApplied);
              if (!bargainApplied) {
                voiceService.speak('Bhaiya ne ₹10 Kirana round off discount sweekar kar liya hai sir!');
              }
            }}
            className={`w-full py-2 rounded-xl font-bold text-xs transition border ${
              bargainApplied
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
            }`}
          >
            {bargainApplied ? '-₹10 Applied ✓' : 'Bargain -₹10'}
          </button>
        </div>

      </div>

      {/* Scannable Real Merchant UPI QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-3.5 text-center animate-in fade-in zoom-in duration-200 max-h-[92vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <PaytmLogo variant="dark" size="sm" showUpiBadge={true} />
                <span className="text-[10px] text-slate-500 font-mono">{upiId}</span>
              </div>
              <button 
                onClick={() => setShowQrModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* Merchant Dues & Soundbox Indicator */}
            <div>
              <span className="text-xs text-slate-500 font-medium block">Total Payable to Merchant</span>
              <span className="text-3xl font-black text-[#002970]">₹{finalTotal}</span>
              <div className="mt-1 flex items-center justify-center gap-1.5">
                <span className="text-xs font-black text-[#002970]">Srinivasa Kamath Stores</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                  Soundbox 3.0 Linked
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono block">MID: PTM-8941920 • {upiId}</span>
            </div>

            {/* Real Merchant QR Image or Generated Dynamic QR */}
            <div className="p-2.5 bg-white rounded-2xl border-2 border-dashed border-[#002970]/30 inline-block shadow-inner">
              <img 
                src={customQrImage || "/srinivasa_qr.jpg"} 
                alt="Srinivasa Kamath B Real QR" 
                className="w-48 h-auto rounded-xl mx-auto object-contain"
                onError={(e) => {
                  if (qrDataUrl) e.currentTarget.src = qrDataUrl;
                }}
              />
            </div>

            {/* ⭐ PAYTM VOICE GULLAK (MIDDLE-CLASS MICRO-SAVINGS VAULT) ⭐ */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50/60 border border-amber-200 text-left space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🐷</span>
                  <div>
                    <span className="text-xs font-black text-amber-950 block">Paytm Voice Gullak</span>
                    <span className="text-[9px] text-amber-800 font-semibold">Middle-Class Micro-Savings Vault</span>
                  </div>
                </div>
                
                {/* Toggle switch */}
                <button
                  type="button"
                  onClick={() => setGullakEnabled(!gullakEnabled)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    gullakEnabled ? 'bg-amber-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      gullakEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {gullakEnabled && (
                <>
                  {/* Spare change choice chips */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-amber-900 font-bold block">
                      Choose Auto-Save Spare Change Amount:
                    </span>
                    <div className="grid grid-cols-4 gap-1">
                      {[10, 15, 20, 50].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setGullakAddOn(amt)}
                          className={`py-1 rounded-lg text-xs font-black border transition active:scale-95 ${
                            gullakAddOn === amt
                              ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                              : 'bg-white text-amber-950 border-amber-200 hover:bg-amber-100/50'
                          }`}
                        >
                          +₹{amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Transparent Middle-Class Breakdown Receipt */}
                  <div className="p-2 rounded-xl bg-white/90 border border-amber-200/80 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between text-slate-700">
                      <span>🏪 Dukandar Bill (Srinivasa Kamath):</span>
                      <span className="font-mono font-bold">₹{finalTotal}</span>
                    </div>
                    <div className="flex items-center justify-between text-amber-900 font-bold">
                      <span className="flex items-center gap-1">
                        <span>🐷</span> Paytm Gullak Micro-Saving:
                      </span>
                      <span className="font-mono text-amber-700">+₹{gullakContribution}</span>
                    </div>
                    <div className="pt-1 border-t border-amber-200/60 flex items-center justify-between font-black text-slate-900 text-xs">
                      <span>💳 Total UPI Bank Debit:</span>
                      <span className="font-mono text-[#002970]">₹{totalUpiDebit}</span>
                    </div>
                  </div>

                  <p className="text-[9px] text-amber-800 leading-tight">
                    ⚡ <strong>Zero confusion:</strong> Merchant Soundbox will ONLY announce <strong>₹{finalTotal}</strong>. Your extra ₹{gullakContribution} goes straight to your Paytm savings vault!
                  </p>
                </>
              )}
            </div>

            {/* Test Payment Trigger Button */}
            <div className="pt-1 flex flex-col gap-2">
              <button
                onClick={handlePaymentSuccess}
                className="w-full py-3.5 rounded-2xl paytm-gradient-btn text-white font-extrabold text-xs shadow-lg hover:brightness-110 active:scale-95 transition"
              >
                Simulate Payment Done (₹{finalTotal} {gullakContribution > 0 ? `+ ₹${gullakContribution} Gullak` : ''})
              </button>
              <button
                onClick={() => setShowQrModal(false)}
                className="w-full py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 🎉 Paytm Voice Gullak Celebration Pop-Up Modal */}
      {showGullakSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4 animate-in zoom-in duration-200">
            
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-amber-600 text-white flex items-center justify-center mx-auto text-3xl shadow-lg shadow-orange-500/30 animate-bounce">
              🐷
            </div>

            <div className="space-y-1">
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-200 inline-block">
                Merchant Payment & Gullak Save Done ✓
              </span>
              <h3 className="font-black text-xl text-[#002970]">
                Shandar Sir! ₹{lastSavedGullakAmount} Saved!
              </h3>
              <p className="text-xs text-slate-600">
                Srinivasa Kamath Stores ko unke poore <strong>₹{finalTotal}</strong> mil gaye, aur bina kisi bojh ke ₹{lastSavedGullakAmount} aapke Gullak me jama ho gaye!
              </p>
            </div>

            {/* Total Balance Card */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-0.5">
              <span className="text-[10px] text-amber-900 font-bold uppercase tracking-wider block">
                Total Paytm Gullak Auto-Savings This Month
              </span>
              <span className="text-2xl font-black text-amber-950">₹{currentGullakTotal}</span>
              <span className="text-[10px] text-emerald-700 font-bold block">
                ↑ Building wealth painless 10-15 rupees at a time!
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 text-left text-[11px] text-[#002970] space-y-0.5">
              <span className="font-extrabold block">🗣️ Aanya's Voice Confirmation:</span>
              <p className="text-[10px] text-slate-600">
                "Soundbox ne dukandar ko ₹{finalTotal} announce kar diya hai. Mahine ke aakhir me aapka wallet ab ₹{currentGullakTotal} bachat ke sath surakshit hai sir!"
              </p>
            </div>

            <button
              onClick={() => setShowGullakSuccessModal(false)}
              className="w-full py-3 rounded-2xl paytm-gradient-btn text-white font-extrabold text-xs shadow-md active:scale-95 transition"
            >
              Shukriya Aanya! Done
            </button>

          </div>
        </div>
      )}

      {/* 1-Second Slate OCR Modal */}
      {showOcrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-purple-600" />
                <span className="font-extrabold text-sm text-[#002970]">Chalkboard Rate OCR</span>
              </div>
              <button onClick={() => setShowOcrModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <p className="text-xs text-slate-600 font-medium">
              Point camera at local kirana chalkboard slate to extract daily mandi rates:
            </p>

            <div className="space-y-2">
              {SLATE_OCR_PRESETS.map((preset) => (
                <div
                  key={preset.id}
                  onClick={() => runSlateOcr(preset)}
                  className="p-3 rounded-2xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 cursor-pointer transition space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#002970]">{preset.storeName}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{preset.timestamp}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {preset.extractedRates.map((r, i) => (
                      <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-700">
                        {r.name}: ₹{r.detectedPrice}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {ocrSuccess && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Mandi rates synced to cart successfully!</span>
              </div>
            )}

            <button
              onClick={() => setShowOcrModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
            >
              Done
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
