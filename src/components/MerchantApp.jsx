import React from 'react';
import { Store, ShieldCheck, Settings, ArrowRight, TrendingUp, Sparkles, Building2 } from 'lucide-react';
import Soundbox3 from './Soundbox3';
import PaytmLogo from './PaytmLogo';

export default function MerchantApp({ upiId, merchantName, customQrImage, onOpenSettings, onSwitchToCustomer }) {
  return (
    <div className="min-h-screen bg-[#F3F7FA] text-slate-800 pb-16">
      
      {/* Official Paytm for Business Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          
          {/* Brand & Store Profile */}
          <div className="flex items-center gap-3">
            <PaytmLogo variant="circle" size="md" />
            <div>
              <div className="flex items-center gap-2">
                <PaytmLogo variant="dark" size="md" showUpiBadge={false} />
                <span className="font-extrabold text-sm text-[#002970]">for Business</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-extrabold border border-emerald-200">
                  VERIFIED MERCHANT
                </span>
              </div>
              <p className="text-xs text-slate-500 font-bold flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-[#00BAF2]" />
                <span>{merchantName}</span>
                <span className="text-slate-300">•</span>
                <span className="font-mono text-[11px] text-slate-400">MID: PTM-8941920</span>
              </p>
            </div>
          </div>

          {/* Right Action & Switcher */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onSwitchToCustomer}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition border border-slate-200"
              title="View Customer Shopping App"
            >
              <span>View Customer App</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            <button
              onClick={onOpenSettings}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition border border-slate-200"
              title="Merchant Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Main Merchant Workspace: Soundbox 3.0 & AwazKhata */}
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        
        {/* Settlement Banner */}
        <div className="p-3.5 rounded-2xl bg-[#002970] text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#00BAF2] flex items-center justify-center font-bold text-slate-950 text-sm">
              ₹
            </div>
            <div>
              <span className="text-xs font-black block">Real-Time Bank Settlement Active</span>
              <span className="text-[11px] text-blue-200">Payments directly credited to linked UPI ID: <strong className="font-mono text-white">{upiId}</strong></span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950">
            Auto-Settlement ON
          </span>
        </div>

        {/* Embedded Soundbox 3.0 Component */}
        <Soundbox3 
          upiId={upiId}
          merchantName={merchantName}
          customQrImage={customQrImage}
        />

      </div>

    </div>
  );
}
