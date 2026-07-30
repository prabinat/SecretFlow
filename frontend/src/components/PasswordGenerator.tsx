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
    <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white ${compact ? 'space-y-4' : 'space-y-5'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">Password Generator</h4>
            <p className="text-[11px] text-slate-400">Generate secure random passwords</p>
          </div>
        </div>

        <button
          type="button"
          onClick={generatePassword}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          title="Generate New Password"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Generated Display Box */}
      <div className="relative flex items-center">
        <input
          type="text"
          readOnly
          value={generatedPassword}
          className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono text-amber-400 tracking-wider truncate focus:outline-none"
        />
        <div className="absolute right-2 flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Copy Password"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Options Controls */}
      <div className="space-y-3 pt-1 border-t border-slate-800/80">
        <div>
          <div className="flex justify-between text-xs text-slate-400 font-semibold mb-1.5">
            <span>Password Length:</span>
            <span className="text-white font-mono">{length} Chars</span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => setLength(parseInt(e.target.value, 10))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-800/80 rounded-lg cursor-pointer hover:bg-slate-800/50">
            <input
              type="checkbox"
              checked={useUppercase}
              onChange={(e) => setUseUppercase(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
            />
            <span className="text-slate-300 font-medium">A-Z</span>
          </label>

          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-800/80 rounded-lg cursor-pointer hover:bg-slate-800/50">
            <input
              type="checkbox"
              checked={useLowercase}
              onChange={(e) => setUseLowercase(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
            />
            <span className="text-slate-300 font-medium">a-z</span>
          </label>

          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-800/80 rounded-lg cursor-pointer hover:bg-slate-800/50">
            <input
              type="checkbox"
              checked={useNumbers}
              onChange={(e) => setUseNumbers(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
            />
            <span className="text-slate-300 font-medium">0-9</span>
          </label>

          <label className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-800/80 rounded-lg cursor-pointer hover:bg-slate-800/50">
            <input
              type="checkbox"
              checked={useSymbols}
              onChange={(e) => setUseSymbols(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-0"
            />
            <span className="text-slate-300 font-medium">!@#$</span>
          </label>
        </div>
      </div>

      {onSelectPassword && (
        <button
          type="button"
          onClick={handleUsePassword}
          className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md"
        >
          <Sparkles className="w-4 h-4" />
          <span>Use This Password as Payload</span>
        </button>
      )}
    </div>
  );
};
