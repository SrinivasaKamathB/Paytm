import React from 'react';

/**
 * Official Paytm Brand Logo Component
 * Uses the exact official assets extracted from the Paytm brand system:
 * - Circle Badge (Icon as shown in official app splash / notification)
 * - Transparent Wordmark (Navy "pay" + Cyan "tm" on light backgrounds)
 * - White Wordmark (White "pay" + Cyan "tm" on dark blue headers)
 */
export default function PaytmLogo({ 
  variant = 'dark',     // 'dark' | 'light' | 'circle'
  size = 'md',          // 'sm' | 'md' | 'lg' | 'xl'
  showUpiBadge = true,
  className = ''
}) {
  const heightClasses = {
    sm: 'h-5',
    md: 'h-7',
    lg: 'h-9',
    xl: 'h-12'
  };

  const circleSizeClasses = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  if (variant === 'circle') {
    return (
      <div className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shadow-sm ${circleSizeClasses[size] || 'w-9 h-9'} ${className}`}>
        <img 
          src="/paytm_circle_logo.png" 
          alt="Paytm Official Logo" 
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const logoSrc = variant === 'light' ? '/paytm_logo_white.png' : '/paytm_logo_transparent.png';

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <img 
        src={logoSrc} 
        alt="Paytm" 
        className={`${heightClasses[size] || 'h-7'} w-auto object-contain select-none`}
      />
      {showUpiBadge && (
        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#00BAF2] text-slate-950 uppercase tracking-wider leading-none shadow-xs">
          UPI
        </span>
      )}
    </div>
  );
}
