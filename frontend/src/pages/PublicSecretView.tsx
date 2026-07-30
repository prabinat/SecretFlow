import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Clock,
  KeyRound
} from 'lucide-react';
import { api } from '../services/api';
import { PublicSecretPayload } from '../types';

export const PublicSecretView: React.FC = () => {
  const { key } = useParams<{ key: string }>();

  const [passphrase, setPassphrase] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payload, setPayload] = useState<PublicSecretPayload | null>(null);

  const [showMask, setShowMask] = useState(false);
  const [copied, setCopied] = useState(false);
  const [burned, setBurned] = useState(false);

  const handleFetchSecret = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!key) return;

    setLoading(true);
    setError(null);

    try {
      const data = await api.viewPublicSecret(key, passphrase || undefined);
      setPayload(data);
      setBurned(true);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve secret payload.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (payload?.secret_content) {
      navigator.clipboard.writeText(payload.secret_content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden text-slate-100">
      {/* Background Decorative Gold Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-xl w-full bg-slate-900 border border-amber-500/20 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-10 relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-500 to-amber-600 flex items-center justify-center text-slate-950 mx-auto shadow-xl shadow-amber-500/20 ring-1 ring-white/20 mb-3">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Secure Secret Portal</h1>
          <p className="text-xs text-amber-400 font-semibold tracking-wider uppercase">Single-Use Credential Delivery</p>
        </div>

        {loading ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-medium">Decrypting single-use secret link...</p>
          </div>
        ) : payload ? (
          /* Secret Display Box */
          <div className="space-y-6 animate-in fade-in zoom-in duration-200">
            
            {/* Single-Use Warning Box */}
            <div className="p-4 bg-amber-950/40 border border-amber-500/30 rounded-2xl flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-200 leading-relaxed">
                <strong className="font-bold text-white block mb-0.5">Single-Use Delivery</strong>
                For your security, this payload will be permanently erased once you leave or refresh this page. Please copy your credentials now.
              </div>
            </div>

            {/* Secret Content Output */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Secret Content
                </label>
                <button
                  type="button"
                  onClick={() => setShowMask(!showMask)}
                  className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 transition-colors font-medium"
                >
                  {showMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showMask ? 'Mask' : 'Unmask'}</span>
                </button>
              </div>

              <div className="relative">
                <textarea
                  readOnly
                  rows={4}
                  value={payload.secret_content}
                  className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-sm font-mono text-emerald-400 focus:outline-none resize-none tracking-wide"
                  style={{
                    WebkitTextSecurity: showMask ? 'disc' : 'none'
                  } as React.CSSProperties}
                />
              </div>
            </div>

            {/* Copy Action Button */}
            <button
              onClick={handleCopy}
              className={`w-full py-3.5 font-bold text-sm rounded-xl transition-all duration-150 flex items-center justify-center gap-2 ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/25'
              }`}
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" />
                  <span>Copy Payload Credentials</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Passphrase Entry / Initial View Prompt */
          <div className="space-y-6">
            {error && (
              <div className="p-4 bg-red-950/60 border border-red-800/80 rounded-2xl text-red-300 text-xs flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleFetchSecret} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Passphrase (If Required)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Enter passphrase if provided by sender..."
                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-amber-500/25 transition-all duration-150 flex items-center justify-center gap-2"
              >
                <Eye className="w-5 h-5" />
                <span>View Secret Link</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
