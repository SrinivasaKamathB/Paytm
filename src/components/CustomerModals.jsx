import React, { useState } from 'react';
import { User, ShieldCheck, Check, Clock, Bell, ArrowUpRight, ArrowDownLeft, Wallet, Building2, X, Sparkles, CheckCircle2, TrendingUp, PiggyBank } from 'lucide-react';
import PaytmLogo from './PaytmLogo';

// 1. Profile Modal
export function ProfileModal({ isOpen, onClose, upiId, merchantName }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200">
        
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <PaytmLogo variant="dark" size="sm" showUpiBadge={false} />
            <span className="text-xs font-black text-[#002970]">User Profile</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-blue-900 to-[#002970] text-white">
          <div className="w-12 h-12 rounded-2xl bg-[#00BAF2] text-slate-950 font-black text-xl flex items-center justify-center shadow-md">
            SK
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-sm">{merchantName || 'Srinivasa Kamath B'}</span>
              <ShieldCheck className="w-4 h-4 text-[#00BAF2]" />
            </div>
            <span className="text-[11px] text-blue-200 font-mono block">{upiId || 'srinivasakamath1705@okhdfcbank'}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 inline-block mt-1">
              KYC Verified Customer
            </span>
          </div>
        </div>

        {/* Linked Accounts */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-500 block">Linked Payment Accounts</span>
          
          <div className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#002970] flex items-center justify-center font-bold text-xs">
                SBI
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 block">State Bank of India</span>
                <span className="text-[10px] text-slate-400 font-mono">A/c ending in •••• 8942</span>
              </div>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-[#002970] font-black">
              Primary
            </span>
          </div>

          <div className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-[#00BAF2] flex items-center justify-center font-bold text-xs">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-800 block">Paytm Wallet</span>
                <span className="text-[10px] text-slate-400">Balance: ₹450.00</span>
              </div>
            </div>
            <span className="text-[10px] text-emerald-600 font-bold">Active</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
        >
          Done
        </button>

      </div>
    </div>
  );
}

// 2. Bank Balance Sheet Modal
export function BankBalanceModal({ isOpen, onClose }) {
  const [pinEntered, setPinEntered] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleCheckBalance = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPinEntered(true);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200">
        
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#002970]" />
            <span className="text-xs font-black text-[#002970]">Account Balance & Passbook</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-[#002970] text-white text-center space-y-1">
          <span className="text-xs text-blue-200 font-medium">State Bank of India (•••• 8942)</span>
          {pinEntered ? (
            <div className="animate-in zoom-in duration-200">
              <span className="text-3xl font-black text-[#00BAF2] block">₹34,250.00</span>
              <span className="text-[10px] text-emerald-300 font-bold">Available to spend via Paytm UPI</span>
            </div>
          ) : (
            <div className="py-2">
              <span className="text-2xl font-black tracking-widest block text-white/50">••••••</span>
              <span className="text-[10px] text-blue-300">UPI PIN Verified</span>
            </div>
          )}
        </div>

        {!pinEntered ? (
          <button
            onClick={handleCheckBalance}
            disabled={loading}
            className="w-full py-3 rounded-2xl paytm-gradient-btn text-white font-extrabold text-xs shadow-md active:scale-95 transition"
          >
            {loading ? 'Checking with Bank...' : 'Fetch Live Bank Balance'}
          </button>
        ) : (
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
          >
            Close
          </button>
        )}

      </div>
    </div>
  );
}

// 3. Notification Drawer Modal
export function NotificationModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const notifications = [
    { id: 1, title: 'Kirana Round-off Applied', desc: 'Saved ₹10 at Srinivasa Kamath Stores with Paytm VoiceCart', time: '10m ago' },
    { id: 2, title: 'Paytm Gullak Auto-Save Active', desc: 'Spare change round-up auto-saving ₹15 on every UPI grocery bill', time: 'Today' },
    { id: 3, title: 'Aanya AI Voice Updated', desc: 'Smooth female conversational companion active', time: 'Today' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200">
        
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#00BAF2]" />
            <span className="text-xs font-black text-[#002970]">Paytm Notifications</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto">
          {notifications.map(n => (
            <div key={n.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#002970]">{n.title}</span>
                <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium">{n.desc}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
        >
          Dismiss
        </button>

      </div>
    </div>
  );
}

// 4. Transaction History / Passbook Modal
export function TransactionHistoryModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const transactions = [
    { id: 1, name: 'Srinivasa Kamath Stores', category: 'Kirana Grocery', amount: 535, type: 'DEBIT', time: 'Today, 3:20 PM' },
    { id: 2, name: 'Auto Ride (Koramangala)', category: 'Transport', amount: 80, type: 'DEBIT', time: 'Today, 1:15 PM' },
    { id: 3, name: 'Mani (Split Bill)', category: 'Transfer', amount: 340, type: 'CREDIT', time: 'Yesterday' },
    { id: 4, name: 'Muv (Chai Stall)', category: 'Snacks', amount: 93, type: 'DEBIT', time: 'Yesterday' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200">
        
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#002970]" />
            <span className="text-xs font-black text-[#002970]">Paytm UPI Passbook</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {transactions.map(tx => (
            <div key={tx.id} className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                  tx.type === 'DEBIT' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {tx.type === 'DEBIT' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 block">{tx.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{tx.time} • {tx.category}</span>
                </div>
              </div>
              <span className={`text-xs font-black ${tx.type === 'DEBIT' ? 'text-slate-800' : 'text-emerald-600'}`}>
                {tx.type === 'DEBIT' ? `-₹${tx.amount}` : `+₹${tx.amount}`}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
        >
          Close Passbook
        </button>

      </div>
    </div>
  );
}

// 5. Paytm Voice Gullak (Spare Change Micro-Savings Vault Modal)
export function GullakModal({ isOpen, onClose, totalSaved = 2465 }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-200">
        
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xl">🐷</span>
            <div>
              <span className="text-xs font-black text-[#002970] block leading-tight">Paytm Voice Gullak</span>
              <span className="text-[10px] text-slate-500 font-medium">Middle-Class Micro-Savings Vault</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Gullak Card */}
        <div className="p-4 rounded-3xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-600 text-white text-center space-y-1 shadow-lg shadow-orange-500/20">
          <span className="text-xs text-amber-100 font-extrabold uppercase tracking-wider block">
            Auto-Saved Spare Change This Month
          </span>
          <span className="text-3xl font-black text-white block">₹{totalSaved}</span>
          <span className="text-[11px] text-amber-100 font-medium block">
            Across 48 daily UPI payments (Chai, Auto, Kirana)
          </span>
        </div>

        {/* How It Works for Middle Class */}
        <div className="space-y-2 text-xs">
          <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 space-y-1">
            <span className="font-extrabold text-[11px] text-amber-900 block">💡 The Middle-Class Problem:</span>
            <p className="text-[11px] leading-relaxed text-amber-800">
              Month-end commitments wipe out savings. But saving <strong>₹10–₹15 spare change</strong> on every UPI payment feels completely painless.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200 text-[#002970] space-y-1">
            <span className="font-extrabold text-[11px] text-[#002970] block">⚡ The Zero-Confusion Split:</span>
            <p className="text-[11px] leading-relaxed text-slate-600">
              The shopkeeper receives their exact bill (Soundbox rings exact dues). The extra ₹15 is silently deposited into your <strong>Paytm Digital Gold / Liquid Vault</strong>!
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl paytm-gradient-btn text-white font-extrabold text-xs shadow-md transition"
        >
          Keep Auto-Saving with Aanya ✓
        </button>

      </div>
    </div>
  );
}
