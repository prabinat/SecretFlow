import React, { useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Lock,
  Mail,
  Copy,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { api } from '../services/api';
import { SecretCreateResult } from '../types';
import { PasswordGenerator } from '../components/PasswordGenerator';

export const CreateSecret: React.FC = () => {
  const [secretContent, setSecretContent] = useState('');
  const [secretType, setSecretType] = useState('Administrator Password');
  const [ttlOption, setTtlOption] = useState('3600'); // default 1 hour
  const [customTtl, setCustomTtl] = useState('7200'); // 2 hours
  const [requirePassphrase, setRequirePassphrase] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [showMask, setShowMask] = useState(true);
  const [showGenerator, setShowGenerator] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<SecretCreateResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretContent.trim()) {
      setError('Please provide secret content before generating a link.');
      return;
    }

    setLoading(true);
    setError(null);

    const ttlValue = ttlOption === 'custom' ? parseInt(customTtl, 10) : parseInt(ttlOption, 10);

    try {
      const result = await api.createSecret({
        secret_content: secretContent,
        secret_type: secretType,
        ttl: ttlValue,
        passphrase: requirePassphrase ? passphrase : undefined,
        recipient_email: recipientEmail || undefined
      });
      setCreatedResult(result);
    } catch (err: any) {
      setError(err.message || 'Failed to generate secret link');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (createdResult) {
      navigator.clipboard.writeText(createdResult.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const resetForm = () => {
    setSecretContent('');
    setCreatedResult(null);
    setRequirePassphrase(false);
    setPassphrase('');
    setRecipientEmail('');
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Create One-Time Secret Link</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Generate an encrypted single-use link. Secret content is proxied to Onetime Secret and never saved locally.
        </p>
      </div>

      {createdResult ? (
        /* Success Screen */
        <div className="bg-white border border-emerald-200 rounded-2xl shadow-xl p-8 space-y-6 text-center animate-in fade-in zoom-in duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner border border-emerald-200">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h3 className="text-2xl font-extrabold text-slate-900">Secret Created Successfully</h3>
            <p className="text-xs text-slate-500 mt-1">
              This link can only be viewed ONCE before permanent destruction.
            </p>
          </div>

          {/* Secure Link Banner */}
          <div className="max-w-xl mx-auto p-4 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-2 text-left">
            <label className="text-[10px] font-bold text-sky-400 uppercase tracking-widest">
              Secure Share Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={createdResult.share_url}
                className="flex-1 bg-slate-950 px-3.5 py-2.5 rounded-lg border border-slate-800 text-sm font-mono text-white tracking-wide truncate focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shrink-0 shadow-md shadow-sky-600/30"
              >
                <Copy className="w-4 h-4" />
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={createdResult.share_url}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl border border-slate-300 transition-colors inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Link</span>
            </a>

            <button
              onClick={resetForm}
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl shadow-md transition-colors inline-flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Another Secret</span>
            </button>
          </div>
        </div>
      ) : (
        /* Create Form */
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Large Secure Input Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Secret Content <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowGenerator(!showGenerator)}
                    className="text-xs text-sky-600 hover:text-sky-800 flex items-center gap-1 font-semibold"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>{showGenerator ? 'Hide Generator' : 'Password Generator'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMask(!showMask)}
                    className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium"
                  >
                    {showMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showMask ? 'Mask Content' : 'Unmask Content'}</span>
                  </button>
                </div>
              </div>

              {showGenerator && (
                <div className="mb-4 animate-in fade-in duration-150">
                  <PasswordGenerator
                    onSelectPassword={(pwd) => {
                      setSecretContent(pwd);
                      setShowGenerator(false);
                    }}
                  />
                </div>
              )}

              <div className="relative">
                <textarea
                  required
                  rows={5}
                  value={secretContent}
                  onChange={(e) => setSecretContent(e.target.value)}
                  placeholder="Paste password, API key, certificate, or credential payload here..."
                  className={`w-full p-4 bg-slate-900 border border-slate-800 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors ${
                    showMask ? 'security-mask' : ''
                  }`}
                  style={{
                    WebkitTextSecurity: showMask ? 'disc' : 'none'
                  } as React.CSSProperties}
                />
              </div>
            </div>

            {/* Dropdowns & Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Secret Type Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Secret Type
                </label>
                <select
                  value={secretType}
                  onChange={(e) => setSecretType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                >
                  <option value="Administrator Password">Administrator Password</option>
                  <option value="VPN Credentials">VPN Credentials</option>
                  <option value="API Token">API Token</option>
                  <option value="Client Credential">Client Credential</option>
                  <option value="Temporary Access">Temporary Access</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Expiration Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Expiration (TTL)
                </label>
                <select
                  value={ttlOption}
                  onChange={(e) => setTtlOption(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                >
                  <option value="900">15 Minutes (900s)</option>
                  <option value="3600">1 Hour (3600s)</option>
                  <option value="14400">4 Hours (14400s)</option>
                  <option value="86400">24 Hours (86400s)</option>
                  <option value="604800">7 Days (604800s)</option>
                  <option value="custom">Custom Duration</option>
                </select>

                {ttlOption === 'custom' && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <input
                      type="number"
                      min={60}
                      max={604800}
                      value={customTtl}
                      onChange={(e) => setCustomTtl(e.target.value)}
                      placeholder="Seconds (e.g. 7200)"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                    />
                    <span className="text-xs text-slate-500 shrink-0">Seconds</span>
                  </div>
                )}
              </div>
            </div>

            {/* Passphrase Toggle & Input */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-sky-600" />
                  <span className="text-xs font-bold text-slate-800">Require Passphrase</span>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requirePassphrase}
                    onChange={(e) => setRequirePassphrase(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sky-600"></div>
                </label>
              </div>

              {requirePassphrase && (
                <div className="pt-2 animate-in fade-in duration-150">
                  <input
                    type="text"
                    required={requirePassphrase}
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Enter explicit passphrase recipient must supply..."
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:border-sky-500"
                  />
                </div>
              )}
            </div>

            {/* Recipient Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Recipient Email (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="client@organization.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-sky-600/25 transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Communicating with Onetime Secret...</span>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Generate Secure Link</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
