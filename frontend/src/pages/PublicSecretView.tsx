import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Copy,
  Check,
  Lock,
  Flame,
  AlertTriangle,
  KeyRound,
  ShieldAlert
} from 'lucide-react';
import { api } from '../services/api';

export const PublicSecretView: React.FC = () => {
  const { key } = useParams<{ key: string }>();

  const [loading, setLoading] = useState(true);
  const [passphraseRequired, setPassphraseRequired] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [secretContent, setSecretContent] = useState<string | null>(null);
  const [secretType, setSecretType] = useState<string>('Credential Payload');
  const [createdBy, setCreatedBy] = useState<string>('OpsSphere MSP');
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (key) {
      fetchSecret();
    }
  }, [key]);

  const fetchSecret = async (pass?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPublicSecret(key!, pass);
      if (res.passphrase_required) {
        setPassphraseRequired(true);
        if (res.secret_type) setSecretType(res.secret_type);
        if (res.created_by) setCreatedBy(res.created_by);
      } else if (res.secret_content) {
        setPassphraseRequired(false);
        setSecretContent(res.secret_content);
        if (res.secret_type) setSecretType(res.secret_type);
        if (res.created_by) setCreatedBy(res.created_by);
      }
    } catch (err: any) {
      setError(err.message || 'Secret link not found or has already been burned.');
    } finally {
      setLoading(false);
    }
  };

  const handlePassphraseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase) return;
    fetchSecret(passphrase);
  };

  const handleCopy = () => {
    if (!secretContent) return;
    navigator.clipboard.writeText(secretContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-lg w-full relative z-10">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white mx-auto shadow-xl shadow-sky-500/20 ring-1 ring-white/20 mb-3">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Secure One-Time Secret</h1>
          <p className="text-xs text-slate-400 mt-1">Self-Hosted One-Time Credential Delivery</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 lg:p-8 backdrop-blur-xl">
          {loading ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-400 font-medium">Retrieving and decrypting payload...</p>
            </div>
          ) : error ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                <Flame className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Secret Unavailable</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">{error}</p>
              </div>
            </div>
          ) : passphraseRequired ? (
            /* Passphrase Required Form */
            <form onSubmit={handlePassphraseSubmit} className="space-y-5">
              <div className="text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center mx-auto mb-2">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">Passphrase Required</h3>
                <p className="text-xs text-slate-400">
                  This payload is protected. Enter the passphrase provided by {createdBy}.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Passphrase
                </label>
                <input
                  type="password"
                  required
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter secret passphrase"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-sky-500/25 transition-all duration-150 flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>Unlock & View Secret</span>
              </button>
            </form>
          ) : secretContent ? (
            /* Revealed Secret Display */
            <div className="space-y-6">
              {/* Burn Warning Banner */}
              <div className="p-3.5 bg-amber-950/60 border border-amber-800/80 rounded-2xl flex items-start gap-3">
                <Flame className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-200 leading-relaxed">
                  <span className="font-bold">This secret has been burned!</span> The payload has been permanently wiped from the server. Copy or save it now before closing this page.
                </div>
              </div>

              {/* Secret Payload Box */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {secretType}
                  </span>
                  <button
                    onClick={() => setShowSecret(!showSecret)}
                    className="flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 transition-colors font-medium"
                  >
                    {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showSecret ? 'Hide Content' : 'Reveal Content'}</span>
                  </button>
                </div>

                <div className="relative">
                  <textarea
                    readOnly
                    rows={4}
                    value={secretContent}
                    style={{ WebkitTextSecurity: showSecret ? 'none' : 'disc' } as React.CSSProperties}
                    className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-sm font-mono text-white focus:outline-none resize-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Copy Action */}
              <button
                onClick={handleCopy}
                className={`w-full py-3.5 font-bold text-sm rounded-xl shadow-lg transition-all duration-150 flex items-center justify-center gap-2 ${
                  copied
                    ? 'bg-emerald-600 text-white shadow-emerald-600/25'
                    : 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-sky-500/25'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Secret Content'}</span>
              </button>
            </div>
          ) : null}
        </div>

        <p className="text-center text-slate-600 text-xs mt-6">
          Self-Hosted Zero-Knowledge Secret Engine • Burn-on-Read
        </p>
      </div>
    </div>
  );
};
