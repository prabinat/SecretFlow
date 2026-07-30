import React from 'react';
import { ExternalLink } from 'lucide-react';

interface OpsSphereBannerProps {
  className?: string;
}

export const OpsSphereBanner: React.FC<OpsSphereBannerProps> = ({ className = '' }) => {
  return (
    <div className={`w-full mt-6 text-center pt-4 border-t border-slate-100 ${className}`}>
      <a
        href="https://opsspheretech.in/"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 hover:bg-amber-50/80 border border-slate-200/80 hover:border-amber-300 text-xs font-medium text-slate-600 hover:text-amber-900 transition-all shadow-sm group"
      >
        <span className="text-[11px] text-slate-500 font-medium">Deployed by</span>
        <span className="font-bold text-slate-900 group-hover:text-amber-800">OpsSphereTech</span>
        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-700 transition-colors" />
      </a>
    </div>
  );
};
