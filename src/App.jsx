import React, { useState, useEffect } from 'react';
import CustomerApp from './components/CustomerApp';
import MerchantApp from './components/MerchantApp';
import SettingsModal from './components/SettingsModal';
import { voiceService } from './services/voiceService';

export default function App() {
  // Determine if Customer or Merchant
  const getInitialRole = () => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    const path = window.location.pathname;

    if (roleParam === 'customer' || path.includes('/customer')) return 'customer';
    if (roleParam === 'merchant' || path.includes('/merchant')) return 'merchant';

    // Auto-detect by device: Phone -> Customer, Laptop/Desktop -> Merchant
    return window.innerWidth < 768 ? 'customer' : 'merchant';
  };

  const [role, setRole] = useState(getInitialRole);
  const [upiId, setUpiId] = useState(localStorage.getItem('paytm_upi_id') || 'srinivasakamath1705@okhdfcbank');
  const [merchantName, setMerchantName] = useState(localStorage.getItem('paytm_merchant_name') || 'Srinivasa Kamath B');
  const [customQrImage, setCustomQrImage] = useState(localStorage.getItem('custom_qr_image') || '/srinivasa_qr.jpg');
  const [hasElevenKey, setHasElevenKey] = useState(!!voiceService.getApiKey());
  const [showSettings, setShowSettings] = useState(false);

  // Sync role to browser URL and history
  const changeRole = (newRole) => {
    setRole(newRole);
    try {
      window.history.pushState({}, '', newRole === 'customer' ? '/customer' : '/merchant');
    } catch (e) {}
  };

  useEffect(() => {
    const handlePopState = () => {
      setRole(getInitialRole());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync settings to localStorage
  useEffect(() => {
    localStorage.setItem('paytm_upi_id', upiId);
  }, [upiId]);

  useEffect(() => {
    localStorage.setItem('paytm_merchant_name', merchantName);
  }, [merchantName]);

  return (
    <div className="min-h-screen bg-[#F3F7FA] text-slate-800">
      
      {/* Role Switcher only shown in Merchant view on laptop for testing */}
      {role === 'merchant' && (
        <div className="fixed top-2 right-2 z-50">
          <div className="p-1 rounded-full bg-white/90 backdrop-blur-md border border-slate-300 shadow-md flex items-center gap-1 text-[11px] font-extrabold">
            <button
              onClick={() => changeRole('customer')}
              className="px-2.5 py-1 rounded-full text-slate-600 hover:text-slate-900 transition"
            >
              📱 View Customer
            </button>
            <button
              onClick={() => changeRole('merchant')}
              className="px-2.5 py-1 rounded-full bg-[#002970] text-white shadow-sm"
            >
              🏪 Merchant Active
            </button>
          </div>
        </div>
      )}

      {/* Render dedicated view based on role */}
      {role === 'customer' ? (
        <CustomerApp 
          upiId={upiId}
          merchantName={merchantName}
          customQrImage={customQrImage}
          onOpenSettings={() => setShowSettings(true)}
        />
      ) : (
        <MerchantApp 
          upiId={upiId}
          merchantName={merchantName}
          customQrImage={customQrImage}
          onOpenSettings={() => setShowSettings(true)}
          onSwitchToCustomer={() => changeRole('customer')}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        upiId={upiId}
        setUpiId={setUpiId}
        merchantName={merchantName}
        setMerchantName={setMerchantName}
        hasElevenKey={hasElevenKey}
        setHasElevenKey={setHasElevenKey}
        customQrImage={customQrImage}
        setCustomQrImage={setCustomQrImage}
      />

    </div>
  );
}
