import React, { useState } from 'react';
import { Camera, X, Flashlight, Image, QrCode, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import PaytmLogo from './PaytmLogo';

export default function ScanQrModal({ isOpen, onClose, onScanSuccess, defaultMerchantQr, upiId, merchantName }) {
  const [isScanning, setIsScanning] = useState(true);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [scannedResult, setScannedResult] = useState(null);

  if (!isOpen) return null;

  const handleSimulateScan = (qrType = 'merchant') => {
    setIsScanning(false);
    const result = {
      merchantName: merchantName || 'Srinivasa Kamath B',
      upiId: upiId || 'srinivasakamath1705@okhdfcbank',
      verified: true
    };
    setScannedResult(result);
    setTimeout(() => {
      onScanSuccess?.(result);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col justify-between p-4 animate-in fade-in duration-200">
      
      {/* Top Header */}
      <div className="flex items-center justify-between text-white pt-2">
        <div className="flex items-center gap-2">
          <PaytmLogo variant="light" size="sm" showUpiBadge={true} />
          <span className="text-xs font-bold text-slate-300">Scan & Pay</span>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setFlashlightOn(!flashlightOn)}
            className={`p-2.5 rounded-full transition ${flashlightOn ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300' : 'bg-white/10 text-white hover:bg-white/20'}`}
          >
            <Flashlight className="w-4 h-4" />
          </button>
          <button 
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center QR Scanner Viewfinder with Scanning Laser */}
      <div className="flex flex-col items-center justify-center my-auto">
        <div className="relative w-72 h-72 rounded-3xl border-2 border-white/40 overflow-hidden shadow-2xl flex items-center justify-center bg-slate-900/40">
          
          {/* Target Corner Markers */}
          <div className="absolute top-3 left-3 w-8 h-8 border-t-4 border-l-4 border-[#00BAF2] rounded-tl-xl" />
          <div className="absolute top-3 right-3 w-8 h-8 border-t-4 border-r-4 border-[#00BAF2] rounded-tr-xl" />
          <div className="absolute bottom-3 left-3 w-8 h-8 border-b-4 border-l-4 border-[#00BAF2] rounded-bl-xl" />
          <div className="absolute bottom-3 right-3 w-8 h-8 border-b-4 border-r-4 border-[#00BAF2] rounded-br-xl" />

          {/* Animated Laser Bar */}
          {isScanning && (
            <div className="absolute left-4 right-4 h-1 bg-gradient-to-r from-transparent via-[#00BAF2] to-transparent shadow-[0_0_15px_#00BAF2] animate-bounce" />
          )}

          {/* Camera Feed or Simulated QR Background */}
          {scannedResult ? (
            <div className="p-4 bg-emerald-950/90 border border-emerald-500 rounded-2xl text-center space-y-2 animate-in zoom-in duration-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <div>
                <span className="text-white font-extrabold text-sm block">{scannedResult.merchantName}</span>
                <span className="text-emerald-300 font-mono text-[11px]">{scannedResult.upiId}</span>
              </div>
              <span className="text-[10px] text-white/80 font-bold bg-emerald-600/50 px-2 py-0.5 rounded-full inline-block">
                Paytm Soundbox Linked ✓
              </span>
            </div>
          ) : (
            <div className="text-center p-4 space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/60">
                <Camera className="w-8 h-8" />
              </div>
              <p className="text-xs text-white/80 font-medium">
                Align any UPI QR code inside the box to pay
              </p>
            </div>
          )}

        </div>

        <p className="text-xs text-white/60 font-medium mt-4 text-center">
          Supports Paytm, GPay, PhonePe, BharatPe & All Bank QRs
        </p>
      </div>

      {/* Bottom Action Cards */}
      <div className="max-w-md w-full mx-auto space-y-2.5 pb-2">
        <button
          onClick={() => handleSimulateScan('merchant')}
          className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-100 text-[#002970] font-black text-xs flex items-center justify-between shadow-lg transition active:scale-95"
        >
          <div className="flex items-center gap-2.5 text-left">
            <div className="w-8 h-8 rounded-xl bg-[#002970] text-[#00BAF2] flex items-center justify-center font-bold">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-xs block leading-tight">Scan Merchant Shop QR</span>
              <span className="text-[10px] text-slate-500">{merchantName || 'Srinivasa Kamath B'}</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#002970] text-[10px] font-extrabold border border-blue-200 flex items-center gap-1">
            Tap to Scan <ArrowRight className="w-3 h-3" />
          </span>
        </button>

        <div className="flex items-center justify-center gap-2 text-white/70 text-xs font-semibold pt-1">
          <ShieldCheck className="w-4 h-4 text-[#00BAF2]" />
          <span>100% Secure Paytm UPI Payments</span>
        </div>
      </div>

    </div>
  );
}
