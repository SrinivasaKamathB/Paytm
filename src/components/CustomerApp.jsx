import React, { useState, useEffect } from 'react';
import { Search, QrCode, Bell, User, Sparkles, Clock, Check, ArrowRight } from 'lucide-react';
import VoiceCart from './VoiceCart';
import PaytmLogo from './PaytmLogo';
import ScanQrModal from './ScanQrModal';
import { ProfileModal, BankBalanceModal, NotificationModal, TransactionHistoryModal, GullakModal } from './CustomerModals';

export default function CustomerApp({ upiId, merchantName, customQrImage, onOpenSettings }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [externalTrigger, setExternalTrigger] = useState(null);

  // Modals state
  const [showProfile, setShowProfile] = useState(false);
  const [showBalance, setShowBalance] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showScanQr, setShowScanQr] = useState(false);
  const [showGullak, setShowGullak] = useState(false);
  const [gullakBalance, setGullakBalance] = useState(() => {
    const saved = localStorage.getItem('gullak_total');
    return saved ? parseInt(saved, 10) : 2465;
  });

  useEffect(() => {
    const handleGullakUpdate = () => {
      const saved = localStorage.getItem('gullak_total');
      if (saved) setGullakBalance(parseInt(saved, 10));
    };
    window.addEventListener('gullak_updated', handleGullakUpdate);
    return () => window.removeEventListener('gullak_updated', handleGullakUpdate);
  }, []);

  // Handle Search input submit (dishes, recipes, queries)
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const query = searchQuery;
    setSearchQuery('');
    setExternalTrigger({ text: query, timestamp: Date.now() });

    // Scroll to Aarav chat box
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  // Handle QR Scan Success
  const handleScanSuccess = (result) => {
    setExternalTrigger({ 
      text: `Scanned QR code for ${result.merchantName}. Paytm QR bhugtan shuru karein!`, 
      action: 'OPEN_QR',
      timestamp: Date.now() 
    });
  };

  // Handle Home Click
  const handleHomeClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F3F7FA] text-slate-800 pb-24">
      
      {/* Official Paytm Consumer App Header */}
      <div className="bg-[#002970] text-white pt-3 pb-4 px-4 shadow-md sticky top-0 z-30">
        <div className="max-w-xl mx-auto space-y-3">
          
          {/* Top Bar: Profile, Logo, QR Scanner, Bell */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button 
                onClick={() => setShowProfile(true)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center font-bold text-sm transition active:scale-95"
                title="View Profile & Linked Banks"
              >
                <User className="w-5 h-5 text-white" />
              </button>
              <PaytmLogo variant="light" size="md" showUpiBadge={true} />
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={onOpenSettings}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
                title="Settings (UPI & ElevenLabs Voice)"
              >
                <Sparkles className="w-4 h-4 text-[#00BAF2]" />
              </button>

              <button 
                onClick={() => setShowNotifications(true)}
                className="relative w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition active:scale-95"
                title="Notifications"
              >
                <Bell className="w-4 h-4 text-white" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00BAF2] ring-2 ring-[#002970]" />
              </button>
            </div>
          </div>

          {/* Fully Interactive Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white text-slate-700 shadow-inner">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search "Veg Fried Rice", "Paneer", or ask Aanya...' 
              className="bg-transparent text-xs w-full focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button 
                type="submit" 
                className="px-2 py-0.5 rounded-lg bg-[#002970] text-[#00BAF2] text-[10px] font-black"
              >
                Go
              </button>
            )}
            <button 
              type="button"
              onClick={() => setShowScanQr(true)}
              className="p-1.5 rounded-lg bg-[#002970] text-[#00BAF2] hover:bg-blue-900 transition active:scale-95 shrink-0"
              title="Open QR Scanner"
            >
              <QrCode className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Paytm UPI Balance Strip */}
          <div className="flex items-center justify-between text-[11px] text-blue-200 pt-0.5 px-1 font-medium">
            <span>Primary Account: <strong className="text-white font-mono">State Bank of India</strong></span>
            <button 
              onClick={() => setShowBalance(true)}
              className="text-[#00BAF2] font-bold hover:underline active:scale-95 transition"
            >
              Check Balance ›
            </button>
          </div>

          {/* Paytm Voice Gullak Savings Vault Strip */}
          <div className="pt-1">
            <button
              onClick={() => setShowGullak(true)}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/25 via-orange-500/20 to-amber-500/15 hover:from-amber-500/35 hover:to-orange-500/30 border border-amber-300/40 text-amber-200 transition active:scale-98 shadow-xs"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base">🐷</span>
                <span className="text-amber-100 font-extrabold text-[11px]">Paytm Voice Gullak:</span>
                <span className="text-white font-mono font-black text-xs">₹{gullakBalance}</span>
                <span className="text-[10px] text-amber-300 font-medium">(Auto-saved)</span>
              </div>
              <span className="text-[#00BAF2] text-[10px] font-bold flex items-center gap-0.5">
                Open Vault ›
              </span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Consumer Content: Conversational Agent VoiceCart */}
      <div className="max-w-xl mx-auto px-4 py-4 space-y-3">
        
        {/* Active Connected Store Card (Explains How Aanya knows the QR!) */}
        <div className="p-3.5 rounded-2xl bg-white border border-blue-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#002970] text-[#00BAF2] flex items-center justify-center font-bold text-base shadow-sm">
              🏬
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xs text-[#002970]">{merchantName || 'Srinivasa Kamath Stores'}</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                  Soundbox Linked ✓
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium block">
                Counter Terminal: PTM-8941920 • Soundbox 3.0
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowScanQr(true)}
            className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#002970] text-[10px] font-extrabold border border-blue-200 transition shrink-0 active:scale-95 flex items-center gap-1"
          >
            <QrCode className="w-3.5 h-3.5 text-[#00BAF2]" />
            <span>Scan Counter</span>
          </button>
        </div>

        {/* Feature Tag */}
        <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-900 to-[#002970] text-white flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#00BAF2] flex items-center justify-center font-bold text-slate-950 text-sm">
              AI
            </div>
            <div>
              <span className="text-xs font-black block">Paytm VoiceCart AI Copilot</span>
              <span className="text-[10px] text-blue-200">Talk to Aanya: Smooth Female Voice Assistant for Kirana Groceries</span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/20 text-[#00BAF2]">
            Online
          </span>
        </div>

        {/* Embedded Conversational VoiceCart Component */}
        <VoiceCart 
          upiId={upiId}
          merchantName={merchantName}
          customQrImage={customQrImage}
          externalTrigger={externalTrigger}
        />

      </div>

      {/* Persistent Bottom Mobile Navigation (100% Functional) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 py-2.5 px-6 shadow-lg">
        <div className="max-w-xl mx-auto flex items-center justify-around text-center">
          
          {/* Home Button */}
          <button 
            onClick={handleHomeClick}
            className="flex flex-col items-center gap-0.5 text-[#002970] active:scale-95 transition"
          >
            <div className="w-7 h-7 rounded-full bg-[#E8F7FD] flex items-center justify-center">
              <span className="font-bold text-xs">🏠</span>
            </div>
            <span className="text-[10px] font-extrabold">Home</span>
          </button>

          {/* Big Center Scan Any QR Button */}
          <button 
            onClick={() => setShowScanQr(true)}
            className="flex flex-col items-center gap-0.5 text-[#002970] scale-110 -mt-3 active:scale-100 transition group"
            title="Scan Any Merchant UPI QR"
          >
            <div className="w-13 h-13 rounded-full paytm-gradient-btn text-white flex items-center justify-center shadow-lg shadow-[#002970]/30 border-2 border-white group-hover:brightness-110">
              <QrCode className="w-6 h-6 text-[#00BAF2]" />
            </div>
            <span className="text-[10px] font-black tracking-tight text-[#002970]">Scan Any QR</span>
          </button>

          {/* History / Passbook Button */}
          <button 
            onClick={() => setShowHistory(true)}
            className="flex flex-col items-center gap-0.5 text-slate-500 hover:text-[#002970] active:scale-95 transition"
          >
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center">
              <Clock className="w-4 h-4 text-slate-600" />
            </div>
            <span className="text-[10px] font-bold">History</span>
          </button>

        </div>
      </div>

      {/* All Functional Modals */}
      <ScanQrModal 
        isOpen={showScanQr}
        onClose={() => setShowScanQr(false)}
        onScanSuccess={handleScanSuccess}
        upiId={upiId}
        merchantName={merchantName}
        defaultMerchantQr={customQrImage}
      />

      <ProfileModal 
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        upiId={upiId}
        merchantName={merchantName}
      />

      <BankBalanceModal 
        isOpen={showBalance}
        onClose={() => setShowBalance(false)}
      />

      <NotificationModal 
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      <TransactionHistoryModal 
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
      />

      <GullakModal 
        isOpen={showGullak}
        onClose={() => setShowGullak(false)}
        totalSaved={gullakBalance}
      />

    </div>
  );
}
