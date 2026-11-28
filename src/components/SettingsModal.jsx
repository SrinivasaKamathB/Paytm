import React, { useState } from 'react';
import { Settings, Key, User, QrCode, Check, Shield, Volume2 } from 'lucide-react';
import { voiceService } from '../services/voiceService';

export default function SettingsModal({ 
  isOpen, 
  onClose, 
  upiId, 
  setUpiId, 
  merchantName, 
  setMerchantName,
  hasElevenKey,
  setHasElevenKey,
  customQrImage,
  setCustomQrImage
}) {
  const [tempKey, setTempKey] = useState(voiceService.getApiKey() || '');
  const [tempUpi, setTempUpi] = useState(upiId);
  const [tempName, setTempName] = useState(merchantName);
  const [tempQrImg, setTempQrImg] = useState(customQrImage || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempQrImg(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    voiceService.setApiKey(tempKey);
    setHasElevenKey(!!tempKey.trim());
    setUpiId(tempUpi.trim() || 'guptakirana@paytm');
    setMerchantName(tempName.trim() || 'Gupta Kirana Store');
    setCustomQrImage(tempQrImg);
    localStorage.setItem('custom_qr_image', tempQrImg);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#002970]">
            <Settings className="w-5 h-5 text-[#00BAF2]" />
            <h3 className="font-extrabold text-[#002970] text-base">Paytm VoiceOS Settings</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xs font-mono font-bold"
          >
            ✕ Close
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm">
          
          {/* ElevenLabs API Key */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-800 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#00BAF2]" />
              <span>ElevenLabs API Key</span>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Active</span>
            </label>
            <input
              type="password"
              placeholder="Paste xi-api-key here..."
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#00BAF2] font-mono text-xs"
            />
            <p className="text-[11px] text-slate-500 font-medium">
              Connected with high-fidelity ElevenLabs voice model.
            </p>
          </div>

          {/* UPI ID for Real QR Code Generation */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-800 flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 text-[#00BAF2]" />
              <span>Your Real UPI ID (Paytm / GPay / PhonePe)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 9790786845@paytm or yourname@okaxis"
              value={tempUpi}
              onChange={(e) => setTempUpi(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#00BAF2] font-mono text-xs font-bold"
            />
            <p className="text-[11px] text-slate-500 font-medium">
              Generated QR codes will dynamically route to this UPI ID!
            </p>
          </div>

          {/* Upload Custom QR Code Screenshot */}
          <div className="space-y-1.5 p-3 rounded-2xl bg-blue-50/60 border border-blue-200">
            <label className="font-bold text-[#002970] text-xs flex items-center justify-between">
              <span>Or Upload Your Own Paytm / PhonePe QR Image:</span>
              {tempQrImg && <span className="text-emerald-600 font-bold text-[10px]">Image Active ✓</span>}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full text-xs text-slate-600 file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#002970] file:text-white hover:file:bg-[#003899] cursor-pointer"
            />
            {tempQrImg && (
              <div className="mt-2 flex items-center gap-2">
                <img src={tempQrImg} alt="Uploaded QR" className="w-16 h-16 rounded-lg object-contain bg-white border border-slate-200 p-1" />
                <button
                  type="button"
                  onClick={() => setTempQrImg('')}
                  className="text-xs text-rose-600 font-bold hover:underline"
                >
                  Remove uploaded image
                </button>
              </div>
            )}
          </div>

          {/* Merchant Store Name */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-800 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#00BAF2]" />
              <span>Merchant / Shop Name</span>
            </label>
            <input
              type="text"
              placeholder="Gupta Kirana & General Store"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#00BAF2] text-xs font-semibold"
            />
          </div>

        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl paytm-gradient-btn hover:brightness-110 text-white text-xs font-extrabold transition flex items-center justify-center gap-1.5 shadow-md shadow-[#002970]/20"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Saved!</span>
              </>
            ) : (
              <span>Save Settings</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
