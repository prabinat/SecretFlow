import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  colorTheme: 'blue' | 'emerald' | 'indigo' | 'amber';
  subtitle?: string;
}

const themeStyles = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    iconBg: 'bg-blue-500',
    accentText: 'text-blue-600'
  },
  emerald: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    iconBg: 'bg-emerald-500',
    accentText: 'text-emerald-600'
  },
  indigo: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    text: 'text-indigo-700',
    iconBg: 'bg-indigo-500',
    accentText: 'text-indigo-600'
  },
  amber: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    iconBg: 'bg-amber-500',
    accentText: 'text-amber-600'
  }
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  colorTheme,
  subtitle
}) => {
  const theme = themeStyles[colorTheme];

  return (
    <div className={`p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl ${theme.bg} ${theme.text} border ${theme.border} flex items-center justify-center shadow-inner`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className={`h-1 w-full ${theme.iconBg} absolute bottom-0 left-0 opacity-80`} />
    </div>
  );
};
