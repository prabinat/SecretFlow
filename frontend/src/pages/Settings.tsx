import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, ShieldCheck, CheckCircle2, AlertCircle, Server, Lock, Timer } from 'lucide-react';
import { AppSettings } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form State
  const [defaultTtl, setDefaultTtl] = useState(3600);
  const [defaultSecretType, setDefaultSecretType] = useState('Administrator Password');
  const [appName, setAppName] = useState('Secret Flow Portal');
  const [sessionTimeoutMins, setSessionTimeoutMins] = useState<number>(() => {
    const saved = localStorage.getItem('portal_session_timeout_mins');
    return saved ? parseInt(saved, 10) : 15;
  });

  const { isAdmin } = useAuth();

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSettings();
      setSettings(data);
      setDefaultTtl(data.default_ttl);
      setDefaultSecretType(data.default_secret_type);
      setAppName(data.app_name);
    } catch (err: any) {
      setError(err.message || 'Failed to load application settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    // Save session timeout duration to localStorage
    localStorage.setItem('portal_session_timeout_mins', sessionTimeoutMins.toString());
    // Dispatch custom storage event so active hook syncs immediately
    window.dispatchEvent(new Event('storage'));

    try {
      const updated = await api.updateSettings({
        default_ttl: defaultTtl,
        default_secret_type: defaultSecretType,
        app_name: appName
      });
      setSettings(updated);
      setSuccessMessage('System configuration & session security preferences saved.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">System Configuration</h2>
        <p className="text-xs text-slate-500">
          Manage your self-hosted security engine preferences, session security, and portal defaults.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200 flex items-center gap-2 animate-slide-down">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 text-emerald-700 text-sm rounded-xl border border-emerald-200 flex items-center gap-2 animate-slide-down">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Session Security & Timeout Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6 hover-lift">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Session Timeout &amp; Inactivity Policy</h3>
              <p className="text-xs text-slate-500">Configure auto-logout after period of inactive user interaction</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Inactivity Timeout Limit</label>
              <select
                value={sessionTimeoutMins}
                onChange={(e) => setSessionTimeoutMins(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:border-amber-500 focus:outline-none"
              >
                <option value={5}>5 Minutes (Maximum Security)</option>
                <option value={15}>15 Minutes (Recommended)</option>
                <option value={30}>30 Minutes (Standard)</option>
                <option value={60}>60 Minutes (Extended)</option>
              </select>
              <p className="text-[11px] text-slate-500 mt-1.5">
                Shows a 60-second warning popup with a countdown ring before automatic logout.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Session Warning Banner</label>
              <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Automatic Inactivity Detection</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Monitors mouse movements, keystrokes, scrolling, and touch events to keep active sessions secure.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Self-Hosted Engine Security Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6 hover-lift">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Self-Hosted Security Engine</h3>
              <p className="text-xs text-slate-500">100% native AES-256-GCM zero-knowledge secret generation &amp; burn-on-read delivery</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Engine Architecture</label>
              <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>100% Native Self-Hosted Engine</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Payload Cryptography</label>
              <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-800 flex items-center justify-between">
                <span>AES-256-GCM Fernet Cipher</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">ACTIVE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Application Defaults Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6 hover-lift">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Portal Application Defaults</h3>
              <p className="text-xs text-slate-500">Default options pre-filled during secret creation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Application Title</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 disabled:bg-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Default Expiration (TTL)</label>
              <select
                disabled={!isAdmin}
                value={defaultTtl}
                onChange={(e) => setDefaultTtl(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 disabled:bg-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value={900}>15 Minutes</option>
                <option value={3600}>1 Hour</option>
                <option value={14400}>4 Hours</option>
                <option value={86400}>24 Hours</option>
                <option value={604800}>7 Days</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Default Secret Category</label>
              <select
                disabled={!isAdmin}
                value={defaultSecretType}
                onChange={(e) => setDefaultSecretType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 disabled:bg-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="Administrator Password">Administrator Password</option>
                <option value="VPN Credentials">VPN Credentials</option>
                <option value="API Token">API Token</option>
                <option value="Client Credential">Client Credential</option>
                <option value="Temporary Access">Temporary Access</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition-all hover-lift flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
