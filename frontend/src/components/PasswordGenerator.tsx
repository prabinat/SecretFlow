import React, { useState, useEffect } from 'react';
import { KeyRound, RefreshCw, Copy, Check, Sparkles } from 'lucide-react';

interface PasswordGeneratorProps {
  onSelectPassword?: (password: string) => void;
  compact?: boolean;
}

export const PasswordGenerator: React.FC<PasswordGeneratorProps> = ({ onSelectPassword, compact = false }) => {
  const [length, setLength] = useState(16);
  const [useUppercase, setUseUppercase] = useState(true);
  const [useLowercase, setUseLowercase] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generatePassword = () => {
    let chars = '';
    if (useUppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useLowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (useNumbers) chars += '0123456789';
    if (useSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (!chars) {
      chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    }

    let pwd = '';
    const cryptoObj = window.crypto || (window as any).msCrypto;
    if (cryptoObj && cryptoObj.getRandomValues) {
      const values = new Uint32Array(length);
      cryptoObj.getRandomValues(values);
      for (let i = 0; i < length; i++) {
        pwd += chars[values[i] % chars.length];
      }
    } else {
      for (let i = 0; i < length; i++) {
        pwd += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    }

    setGeneratedPassword(pwd);
  };

  useEffect(() => {
    generatePassword();
  }, [length, useUppercase, useLowercase, useNumbers, useSymbols]);

  const handleCopy = () => {
    if (!generatedPassword) return;
    navigator.clipboard.writeText(generatedPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUsePassword = () => {
    if (onSelectPassword && generatedPassword) {
      onSelectPassword(generatedPassword);
    }
  };

  return (
    <div className={`bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5 text-slate-800 flex flex-col justify-between ${compact ? 'space-y-4' : ''}`}>
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">Password Generator</h4>
              <p className="text-[11px] text-slate-500">Generate secure random passwords</p>
            </div>
          </div>

          <button
            type="button"
            onClick={generatePassword}
            className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors flex items-center gap-1.5 text-xs font-semibold"
            title="Generate New Password"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {/* Generated Display Box */}
        <div className="relative flex items-center mb-4">
          <input
            type="text"
            readOnly
            value={generatedPassword}
            className="w-full px-4 py-3 bg-amber-50/70 border border-amber-200 rounded-xl text-sm font-mono text-amber-900 font-bold tracking-wider truncate focus:outline-none"
          />
          <div className="absolute right-2 flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopy}
              className="p-2 text-slate-500 hover:text-amber-800 hover:bg-amber-100/60 rounded-lg transition-colors"
              title="Copy Password"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Options Controls */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div>
            <div className="flex justify-between text-xs text-slate-600 font-semibold mb-1.5">
              <span>Password Length:</span>
              <span className="text-amber-700 font-mono font-bold">{length} Chars</span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <label className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-amber-50/50">
              <input
                type="checkbox"
                checked={useUppercase}
                onChange={(e) => setUseUppercase(e.target.checked)}
                className="rounded border-slate-300 text-amber-500 focus:ring-0"
              />
              <span className="text-slate-700 font-semibold">A-Z</span>
            </label>

            <label className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-amber-50/50">
              <input
                type="checkbox"
                checked={useLowercase}
                onChange={(e) => setUseLowercase(e.target.checked)}
                className="rounded border-slate-300 text-amber-500 focus:ring-0"
              />
              <span className="text-slate-700 font-semibold">a-z</span>
            </label>

            <label className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-amber-50/50">
              <input
                type="checkbox"
                checked={useNumbers}
                onChange={(e) => setUseNumbers(e.target.checked)}
                className="rounded border-slate-300 text-amber-500 focus:ring-0"
              />
              <span className="text-slate-700 font-semibold">0-9</span>
            </label>

            <label className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-amber-50/50">
              <input
                type="checkbox"
                checked={useSymbols}
                onChange={(e) => setUseSymbols(e.target.checked)}
                className="rounded border-slate-300 text-amber-500 focus:ring-0"
              />
              <span className="text-slate-700 font-semibold">!@#$</span>
            </label>
          </div>
        </div>
      </div>

      {onSelectPassword && (
        <button
          type="button"
          onClick={handleUsePassword}
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md mt-4"
        >
          <Sparkles className="w-4 h-4" />
          <span>Use Password as Payload</span>
        </button>
      )}
    </div>
  );
};
