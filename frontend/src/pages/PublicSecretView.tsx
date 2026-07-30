import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Copy,
  CheckCircle2,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { PublicSecretPayload } from '../types';
import { SecretFlowLogo } from '../components/SecretFlowLogo';

export const PublicSecretView: React.FC = () => {
  const { key } = useParams<{ key: string }>();

  const [info, setInfo] = useState<{
    secret_key: string;
    has_passphrase: boolean;
    secret_type: string;
    created_by: string;
  } | null>(null);

  const [passphrase, setPassphrase] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchingPayload, setFetchingPayload] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payload, setPayload] = useState<PublicSecretPayload | null>(null);

  const [showMask, setShowMask] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!key) return;
    setLoading(true);
    setError(null);
    api.getPublicSecretInfo(key)
      .then((data) => {
        setInfo(data);
      })
      .catch((err) => {
        setError(err.message || 'Credential link not found or has already been viewed.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [key]);

  const handleFetchSecret = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!key) return;

    setFetchingPayload(true);
    setError(null);

    try {
      const data = await api.viewPublicSecret(key, passphrase || undefined);
      setPayload(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve credentials.');
    } finally {
      setFetchingPayload(false);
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
    <div className="min-h-screen bg-gradient-to-br from-amber-50/70 via-white to-yellow-50/60 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden text-slate-800">
      {/* Background Decorative Gold Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-xl w-full bg-white border border-amber-200/80 rounded-3xl shadow-2xl shadow-amber-500/10 overflow-hidden p-6 sm:p-10 relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <SecretFlowLogo size="lg" className="mx-auto mb-3" />
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Secret Flow</h1>
          <p className="text-xs text-amber-700 font-bold tracking-wider uppercase">Secure Credential Delivery</p>
        </div>

        {loading ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Checking link status...</p>
          </div>
        ) : error ? (
          /* Error State */
          <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
            <h3 className="text-base font-bold text-red-900">Link Unavailable</h3>
            <p className="text-xs text-red-700 leading-relaxed">{error}</p>
          </div>
        ) : payload ? (
          /* Secret Display Box */
          <div className="space-y-6 animate-in fade-in zoom-in duration-200">
            
            {/* Single-Use Warning Box */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 leading-relaxed font-medium">
                <strong className="font-bold block text-slate-900 mb-0.5">Single-Use Delivery</strong>
                This credential link has been accessed and permanently removed from our server. Please copy your information before closing or refreshing this page.
              </div>
            </div>

            {/* Secret Content Output */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Secure Credentials
                </label>
                <button
                  type="button"
                  onClick={() => setShowMask(!showMask)}
                  className="flex items-center gap-1.5 text-xs text-amber-700 hover:text-amber-800 transition-colors font-bold"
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
                  className="w-full p-4 bg-slate-50 border border-amber-200 rounded-2xl text-sm font-mono text-slate-900 font-bold focus:outline-none resize-none tracking-wide"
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
                  : 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/25'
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
                  <span>Copy Credentials</span>
                </>
              )}
            </button>
          </div>
        ) : (
          /* Landing Card: If passphrase is required, show input; otherwise show click-to-reveal */
          <div className="space-y-6">
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700 leading-relaxed">
                <strong className="font-bold text-slate-900 block mb-0.5">Single-Use Secure Link</strong>
                This link will display your credentials once. After viewing, the link is permanently destroyed.
              </div>
            </div>

            <form onSubmit={handleFetchSecret} className="space-y-5">
              {info?.has_passphrase && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Passphrase Required <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={passphrase}
                      onChange={(e) => setPassphrase(e.target.value)}
                      placeholder="Enter passphrase provided by sender..."
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={fetchingPayload}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-amber-500/25 transition-all duration-150 flex items-center justify-center gap-2"
              >
                <Eye className="w-5 h-5" />
                <span>{fetchingPayload ? 'Retrieving Credentials...' : 'Reveal Credentials'}</span>
              </button>
            </form>
          </div>
        )}

        {/* Public OpsSphereTech Marketing & Branding Banner */}
        <div className="pt-5 border-t border-amber-100 text-center space-y-1.5">
          <p className="text-[11px] font-medium text-slate-500">
            Need a secure tool setup or IT infrastructure for your business?
          </p>
          <a
            href="https://opsspheretech.in/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors group"
          >
            <span>Setup by OpsSphereTech</span>
            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </div>
  );
};
