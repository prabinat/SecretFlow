import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Key, Shield, CheckCircle2, AlertCircle, Server } from 'lucide-react';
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
  const [otsRegion, setOtsRegion] = useState('EU (eu.onetimesecret.com)');
  const [otsApiUrl, setOtsApiUrl] = useState('https://eu.onetimesecret.com/api/v1');
  const [otsEmail, setOtsEmail] = useState('');
  const [otsApiKey, setOtsApiKey] = useState('');
  const [defaultTtl, setDefaultTtl] = useState(3600);
  const [defaultSecretType, setDefaultSecretType] = useState('Administrator Password');
  const [appName, setAppName] = useState('Secure Secret Portal');

  const { isAdmin } = useAuth();

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSettings();
      setSettings(data);
      setOtsRegion(data.ots_region);
      setOtsApiUrl(data.ots_api_url);
      setOtsEmail(data.ots_email);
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

    try {
      const updated = await api.updateSettings({
        ots_region: otsRegion,
        ots_api_url: otsApiUrl,
        ots_email: otsEmail,
        ots_api_key: otsApiKey || undefined,
        default_ttl: defaultTtl,
        default_secret_type: defaultSecretType,
        app_name: appName
      });
      setSettings(updated);
      setOtsApiKey('');
      setSuccessMessage('System configuration saved successfully.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">System & API Settings</h2>
        <p className="text-xs text-slate-500">
          Configure backend Onetime Secret integration credentials and portal defaults.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 text-emerald-700 text-sm rounded-xl border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Onetime Secret API Settings Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Onetime Secret API Credentials</h3>
              <p className="text-xs text-slate-500">Credentials are stored securely in backend server state &amp; never exposed</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Onetime Secret Region</label>
              <select
                disabled={!isAdmin}
                value={otsRegion}
                onChange={(e) => setOtsRegion(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-sky-500 disabled:bg-slate-100"
              >
                <option value="EU (eu.onetimesecret.com)">EU Region (eu.onetimesecret.com)</option>
                <option value="US (onetimesecret.com)">US Region (onetimesecret.com)</option>
                <option value="Custom Self-Hosted">Custom / Self-Hosted Instance</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">API Endpoint Base URL</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={otsApiUrl}
                onChange={(e) => setOtsApiUrl(e.target.value)}
                placeholder="https://eu.onetimesecret.com/api/v1"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono text-slate-800 focus:outline-none focus:border-sky-500 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">OTS Account Email (OTS_EMAIL)</label>
              <input
                type="email"
                disabled={!isAdmin}
                value={otsEmail}
                onChange={(e) => setOtsEmail(e.target.value)}
                placeholder="technician@msp-domain.com"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:border-sky-500 disabled:bg-slate-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">OTS API Key (OTS_API_KEY)</label>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  {settings?.ots_api_key_configured ? 'KEY CONFIGURED' : 'NO KEY SET'}
                </span>
              </div>
              <input
                type="password"
                disabled={!isAdmin}
                value={otsApiKey}
                onChange={(e) => setOtsApiKey(e.target.value)}
                placeholder={settings?.ots_api_key_configured ? '•••••••••••••••• (Leave blank to keep existing)' : 'Enter OTS API Key'}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono text-slate-800 focus:outline-none focus:border-sky-500 disabled:bg-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Application Defaults Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center">
              <Shield className="w-5 h-5" />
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
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Default Expiration (TTL)</label>
              <select
                disabled={!isAdmin}
                value={defaultTtl}
                onChange={(e) => setDefaultTtl(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 disabled:bg-slate-100"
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
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-800 disabled:bg-slate-100"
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

        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Changes...' : 'Save Settings'}</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
