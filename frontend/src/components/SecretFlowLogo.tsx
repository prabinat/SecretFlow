import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SecretFlowLogo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const dimensions = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <img
        src="/logo.png"
        alt="Secret Flow"
        className={`${dimensions} rounded-xl object-cover border border-amber-300 shadow-md shadow-amber-500/20`}
        onError={(e) => {
          // Fallback if image fails to render
          (e.target as HTMLElement).style.display = 'none';
        }}
      />
      {/* SVG Custom Logo Mark Fallback */}
      <div className={`hidden ${dimensions} rounded-xl bg-gradient-to-tr from-amber-500 via-yellow-500 to-amber-600 items-center justify-center text-slate-950 font-extrabold shadow-md shadow-amber-500/20 ring-1 ring-white/30`}>
        <svg className="w-5 h-5 text-slate-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <circle cx="12" cy="10" r="2"/>
          <path d="m13.4 11.4 3 3"/>
        </svg>
      </div>
    </div>
  );
};
