import React from 'react';
import { ExternalLink, ShieldCheck, ArrowRight } from 'lucide-react';

interface OpsSphereBannerProps {
  className?: string;
  variant?: 'compact' | 'full';
}

export const OpsSphereBanner: React.FC<OpsSphereBannerProps> = ({ className = '', variant = 'full' }) => {
  return (
    <div className={`w-full mt-6 ${className}`}>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-amber-500/15 border border-amber-200/90 p-4 sm:p-5 text-left shadow-sm group hover:border-amber-300 transition-all">
        {/* Subtle Background Glow */}
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-slate-950 text-amber-400 font-extrabold text-[10px] uppercase tracking-wider shadow-sm flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-400" />
                <span>OpsSphereTech</span>
              </span>
              <span className="text-[11px] font-bold text-slate-700">Official Infrastructure Partner</span>
            </div>

            <p className="text-xs text-slate-600 font-medium leading-relaxed max-w-sm">
              Need custom self-hosted security tools, Cloud DevOps, or IT deployment for your enterprise?
            </p>
          </div>

          <a
            href="https://opsspheretech.in/"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md shadow-slate-950/10 flex items-center gap-1.5 transition-all group-hover:bg-amber-600 group-hover:shadow-amber-500/20"
          >
            <span>Explore Solutions</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </div>
  );
};
