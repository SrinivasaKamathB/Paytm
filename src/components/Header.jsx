import React from 'react';
import { Mic, Volume2, Settings, Sparkles, ShieldCheck, ShoppingCart, Radio, Wallet } from 'lucide-react';
import PaytmLogo from './PaytmLogo';

export default function Header({ activeTab, setActiveTab, onOpenSettings, isSpeaking, hasElevenKey }) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Official Paytm Brand Style */}
        <div className="flex items-center gap-3">
          <PaytmLogo variant="circle" size="md" />
          <div>
            <div className="flex items-center gap-1.5">
              <PaytmLogo variant="dark" size="sm" showUpiBadge={false} />
              <span className="font-bold text-[10px] px-2 py-0.5 rounded-full bg-[#E8F7FD] text-[#002970] border border-[#00BAF2]/40 uppercase tracking-wider font-mono">
                VoiceOS
              </span>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
              <Sparkles className="w-3 h-3 text-[#00BAF2]" />
              Official Hackathon Suite • ElevenLabs & Paytm AI+
            </p>
          </div>
        </div>

        {/* Status Indicators & Settings */}
        <div className="flex items-center gap-2">
          {/* ElevenLabs Status Pill */}
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
            hasElevenKey 
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
              : 'bg-blue-50 border-blue-200 text-[#002970]'
          }`}>
            <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-bounce text-emerald-600' : 'text-[#00BAF2]'}`} />
            <span className="hidden sm:inline">{hasElevenKey ? 'ElevenLabs AI Active' : 'Voice Ready'}</span>
            <span className="sm:hidden">{hasElevenKey ? 'ElevenLabs' : 'Voice'}</span>
          </div>

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition border border-slate-200 shadow-sm"
            title="Configure ElevenLabs Key & UPI ID"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs (Paytm App Style) */}
      <div className="max-w-5xl mx-auto px-4 pb-2">
        <nav className="flex space-x-1.5 p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80">
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'cart'
                ? 'bg-[#002970] text-white shadow-md shadow-[#002970]/25'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <ShoppingCart className="w-4 h-4 text-[#00BAF2]" />
            <span>1. VoiceCart</span>
            <span className="hidden md:inline text-[11px] opacity-80">(Shopper)</span>
          </button>

          <button
            onClick={() => setActiveTab('soundbox')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'soundbox'
                ? 'bg-[#002970] text-white shadow-md shadow-[#002970]/25'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Radio className="w-4 h-4 text-[#00BAF2]" />
            <span>2. Soundbox 3.0</span>
            <span className="hidden md:inline text-[11px] opacity-80">(Merchant)</span>
          </button>

          <button
            onClick={() => setActiveTab('cfo')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'cfo'
                ? 'bg-[#002970] text-white shadow-md shadow-[#002970]/25'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Wallet className="w-4 h-4 text-[#00BAF2]" />
            <span>3. PocketCFO</span>
            <span className="hidden md:inline text-[11px] opacity-80">(Personal)</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
