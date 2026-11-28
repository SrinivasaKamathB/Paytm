import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import { 
  Radio, Mic, MicOff, Volume2, ShieldCheck, CheckCircle2, 
  Send, Users, TrendingUp, Sparkles, AlertTriangle, MessageCircle, QrCode
} from 'lucide-react';
import { MERCHANT_LEDGER, MERCHANT_DAILY_STATS } from '../data/mockData';
import { voiceService } from '../services/voiceService';
import PaytmLogo from './PaytmLogo';

export default function Soundbox3({ upiId, merchantName, customQrImage, incomingPayment }) {
  const [activeLedger, setActiveLedger] = useState(MERCHANT_LEDGER);
  const [isListening, setIsListening] = useState(false);
  const [deviceStatus, setDeviceStatus] = useState('STANDBY'); // STANDBY, LISTENING, PROCESSING, CONFIRMED
  const [soundboxLedgerTotal, setSoundboxLedgerTotal] = useState(MERCHANT_DAILY_STATS.totalCollection);
  const [activeVoiceBill, setActiveVoiceBill] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [spokenFeedback, setSpokenFeedback] = useState('');

  // Connect to SSE stream to receive live payment events from Phone
  useEffect(() => {
    let eventSource;
    try {
      eventSource = new EventSource('/api/events');
      eventSource.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.type === 'PAYMENT_RECEIVED') {
            triggerPaymentReceived(data.amount, data.source);
          }
        } catch (err) {
          console.log('SSE parse error:', err);
        }
      };
    } catch (err) {
      console.log('SSE connection error:', err);
    }

    return () => {
      if (eventSource) eventSource.close();
    };
  }, []);

  // Generate QR when a voice bill is generated
  useEffect(() => {
    if (activeVoiceBill) {
      const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(merchantName)}&am=${activeVoiceBill.amount}&cu=INR&tn=Paytm_Soundbox_Bill`;
      QRCode.toDataURL(upiUrl, { width: 200, margin: 1, color: { dark: '#002970', light: '#FFFFFF' } })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error(err));
    }
  }, [activeVoiceBill, upiId, merchantName]);

  // Trigger Soundbox Payment Received Event
  const triggerPaymentReceived = (amount, note) => {
    setDeviceStatus('CONFIRMED');
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.5 } });
    
    voiceService.playPaytmChime(amount, () => {
      setDeviceStatus('STANDBY');
    });

    setSoundboxLedgerTotal(prev => prev + amount);
  };

  // Voice command handler on the Soundbox mic
  const handleVoiceCommand = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      setDeviceStatus('STANDBY');
      return;
    }

    setIsListening(true);
    setDeviceStatus('LISTENING');
    setSpokenFeedback('Listening to merchant voice...');

    voiceService.startListening(
      (transcript) => {
        setIsListening(false);
        setDeviceStatus('PROCESSING');
        processMerchantSpeech(transcript);
      },
      (err) => {
        setIsListening(false);
        setDeviceStatus('STANDBY');
        setSpokenFeedback('Voice not detected. Try clicking one of the preset voice buttons below!');
      }
    );
  };

  const processMerchantSpeech = (text) => {
    const lower = text.toLowerCase();

    // Command 1: Hands-Free Voice Bill
    if (lower.includes('chai') || lower.includes('tea') || lower.includes('samosa') || lower.includes('bill')) {
      const bill = {
        items: '2 Cutting Chai, 1 Maska Bun, 1 Samosa',
        amount: 65,
      };
      setActiveVoiceBill(bill);
      const msg = `2 cutting chai, 1 maska bun, aur 1 samosa. Total ₹65 hua! QR code ready hai.`;
      setSpokenFeedback(msg);
      voiceService.speak(msg, null, () => setDeviceStatus('STANDBY'));
    } 
    // Command 2: Udhaar Query ("Mani ka udhaar", "Muv ka udhaar", "Ramesh ka udhaar")
    else if (lower.includes('mani') || lower.includes('muv') || lower.includes('ramesh') || lower.includes('udhaar') || lower.includes('khata')) {
      let customer = activeLedger[0];
      if (lower.includes('muv')) {
        customer = activeLedger.find(c => c.customerName.toLowerCase() === 'muv') || activeLedger[1];
      } else if (lower.includes('mani')) {
        customer = activeLedger.find(c => c.customerName.toLowerCase() === 'mani') || activeLedger[0];
      } else if (lower.includes('ramesh')) {
        customer = activeLedger.find(c => c.customerName.toLowerCase().includes('ramesh')) || activeLedger[2];
      }

      const msg = `${customer.customerName} ji ka ₹${customer.pendingAmount} ka udhaar pending hai. WhatsApp payment reminder ready hai!`;
      setSpokenFeedback(msg);
      voiceService.speak(msg, null, () => setDeviceStatus('STANDBY'));
    }
    // Command 3: Daily Sales Report ("Aaj ka hisab")
    else if (lower.includes('hisab') || lower.includes('sales') || lower.includes('collection') || lower.includes('today')) {
      const msg = `Aaj subah se total ₹${soundboxLedgerTotal} prapt hue hain! UPI se ₹${soundboxLedgerTotal - 900} aur cash ₹900.`;
      setSpokenFeedback(msg);
      voiceService.speak(msg, null, () => setDeviceStatus('STANDBY'));
    } else {
      const bill = {
        items: 'General Kirana Order',
        amount: 120,
      };
      setActiveVoiceBill(bill);
      const msg = `Order total ₹120. Paytm QR code display par active hai.`;
      setSpokenFeedback(msg);
      voiceService.speak(msg, null, () => setDeviceStatus('STANDBY'));
    }
  };

  // Generate WhatsApp Voice Note Link
  const sendWhatsAppReminder = (customer) => {
    const text = encodeURIComponent(customer.whatsappMessage);
    const url = `https://wa.me/${customer.phone.replace(/[^0-9]/g, '')}?text=${text}`;
    window.open(url, '_blank');
    voiceService.speak(`WhatsApp payment reminder link generated for ${customer.customerName}!`);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Acoustic Gate & Crowd Defense Status */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E8F7FD] border border-[#00BAF2]/30 flex items-center justify-center text-[#002970]">
            <ShieldCheck className="w-6 h-6 text-[#00BAF2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base text-[#002970]">Acoustic Gate 3.0 Active</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-200">
                CROWD FILTER ON
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Near-field 1m audio cone • Wake-word: <span className="text-[#002970] font-bold font-mono">"Paytm, bill banao..."</span> • Merchant voice fingerprint verified
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-bold">Today's Collection:</span>
          <span className="text-xl font-black font-mono text-[#002970]">₹{soundboxLedgerTotal}</span>
        </div>
      </div>

      {/* Main Grid: Hardware Soundbox (Left) & AwazKhata / Analytics (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Physical Paytm Soundbox 3.0 Hardware Mockup (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-sm p-6 rounded-3xl border border-blue-900 shadow-2xl relative overflow-hidden bg-gradient-to-b from-[#002970] to-[#001740] text-white">
            
            {/* Paytm Logo Badge */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <PaytmLogo variant="light" size="md" showUpiBadge={false} />
                <span className="text-[10px] px-2.5 py-0.5 bg-[#00BAF2] text-slate-950 font-black rounded-full uppercase tracking-wider">
                  Soundbox 3.0
                </span>
              </div>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold ${
                deviceStatus === 'CONFIRMED'
                  ? 'bg-emerald-400 text-slate-950 animate-pulse'
                  : deviceStatus === 'LISTENING'
                  ? 'bg-amber-400 text-slate-950 animate-pulse'
                  : 'bg-white/20 text-white'
              }`}>
                {deviceStatus}
              </span>
            </div>

            {/* Glowing Circular LED Speaker Ring */}
            <div className="relative my-4 flex items-center justify-center">
              <div className={`w-36 h-36 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
                deviceStatus === 'CONFIRMED'
                  ? 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_45px_rgba(16,185,129,0.7)] scale-105'
                  : deviceStatus === 'LISTENING'
                  ? 'border-amber-400 bg-amber-500/20 shadow-[0_0_40px_rgba(245,158,11,0.6)] scale-105'
                  : 'border-[#00BAF2] bg-[#00BAF2]/10 shadow-[0_0_30px_rgba(0,186,242,0.4)]'
              }`}>
                {/* Speaker Grille dots pattern */}
                <div className="w-24 h-24 rounded-full bg-[#001740] border border-blue-800 flex flex-col items-center justify-center p-3 text-center">
                  <Volume2 className={`w-8 h-8 ${deviceStatus === 'CONFIRMED' ? 'text-emerald-400 animate-bounce' : 'text-[#00BAF2]'}`} />
                  <span className="text-[10px] text-blue-200 font-mono mt-1 font-semibold">10W Speaker</span>
                </div>
              </div>
            </div>

            {/* Soundbox LCD Front Screen Display */}
            <div className="mt-3 p-4 rounded-2xl bg-[#001130] border border-blue-800/80 text-center space-y-2 shadow-inner">
              <span className="text-[10px] text-blue-300 uppercase tracking-widest font-mono font-bold">LCD Smart Display</span>
              
              {activeVoiceBill ? (
                <div className="space-y-2">
                  <p className="text-xs text-[#00BAF2] font-semibold">{activeVoiceBill.items}</p>
                  <p className="text-3xl font-black text-white font-mono">₹{activeVoiceBill.amount}</p>
                  
                  {(customQrImage || qrDataUrl) && (
                    <div className="bg-white p-2 rounded-2xl inline-block shadow-md">
                      <img 
                        src={customQrImage || qrDataUrl} 
                        alt="LCD QR" 
                        className="w-32 h-32 mx-auto object-contain rounded-lg" 
                      />
                    </div>
                  )}

                  <button
                    onClick={() => triggerPaymentReceived(activeVoiceBill.amount, activeVoiceBill.items)}
                    className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition shadow-md"
                  >
                    Simulate Customer Scanned & Paid ✓
                  </button>
                </div>
              ) : (
                <div className="py-4 space-y-1">
                  <p className="text-sm font-bold text-white">Ready for voice commands</p>
                  <p className="text-xs text-blue-300">"Paytm, bill banao..."</p>
                </div>
              )}
            </div>

            {/* Hardware Voice Trigger Button */}
            <div className="mt-4 pt-3 border-t border-blue-800/80 flex items-center justify-between">
              <button
                onClick={handleVoiceCommand}
                className={`flex-1 py-3.5 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-lg ${
                  isListening
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-[#00BAF2] hover:bg-[#00a3d4] text-[#002970]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? 'Listening to Shopkeeper...' : 'Talk to Soundbox (Mic)'}</span>
              </button>
            </div>

            {spokenFeedback && (
              <p className="mt-2 text-xs text-[#00BAF2] text-center font-bold">
                "{spokenFeedback}"
              </p>
            )}

            {/* Preset Spoken Prompts */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => processMerchantSpeech('2 chai 1 samosa bill banao')}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-bold text-left transition"
              >
                🗣️ "2 Chai, 1 Samosa"
              </button>
              <button
                onClick={() => processMerchantSpeech('aaj ka hisab batao')}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[11px] font-bold text-left transition"
              >
                📊 "Aaj Ka Hisab Batao"
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: AwazKhata (Spoken Ledger) & Merchant Insights (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* AwazKhata (Spoken Udhaar Ledger) */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-[#002970] text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#00BAF2]" />
                  <span>AwazKhata (Spoken Udhaar Ledger)</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">Ask Soundbox who owes money and send instant voice reminders</p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => processMerchantSpeech('mani ka udhaar batao')}
                  className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#002970] text-xs font-bold transition shadow-sm"
                >
                  Mani (₹340)
                </button>
                <button
                  onClick={() => processMerchantSpeech('muv ka udhaar batao')}
                  className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#002970] text-xs font-bold transition shadow-sm"
                >
                  Muv (₹520)
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {activeLedger.map(customer => (
                <div
                  key={customer.id}
                  className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200 flex items-center justify-between gap-3 hover:border-slate-300 transition"
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-sm text-slate-900">{customer.customerName}</span>
                    <p className="text-xs text-slate-500 font-mono">{customer.phone} • {customer.lastPurchase}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-rose-600 text-base">₹{customer.pendingAmount}</span>
                    
                    {/* WhatsApp Voice Note Reminder Button */}
                    <button
                      onClick={() => sendWhatsAppReminder(customer)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                      title="Send WhatsApp Payment Link with Voice Note"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Link</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Sales Executive Summary */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-[#002970] text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>Today's Merchant Business Summary</span>
              </h3>
              <span className="text-xs text-slate-500 font-bold font-mono">24 Orders</span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-medium block">Total Collection</span>
                <span className="font-black text-xl text-[#002970] font-mono">₹{soundboxLedgerTotal}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-xs text-emerald-800 font-medium block">Paytm UPI</span>
                <span className="font-black text-xl text-emerald-700 font-mono">₹{soundboxLedgerTotal - 900}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                <span className="text-xs text-amber-800 font-medium block">Cash Paid</span>
                <span className="font-black text-xl text-amber-700 font-mono">₹900</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
              <span className="font-medium">Top Sellers: Masala Chai, Samosa, Basmati Rice</span>
              <button
                onClick={() => processMerchantSpeech('aaj ka hisab batao')}
                className="text-[#002970] font-bold hover:underline"
              >
                Hear Audio Summary 🎙️
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
