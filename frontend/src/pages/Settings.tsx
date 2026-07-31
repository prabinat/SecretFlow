import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, Server, BookOpen, ExternalLink, ShieldCheck } from 'lucide-react';
import { AppSettings } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DocumentationModal } from '../components/DocumentationModal';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showDocModal, setShowDocModal] = useState(false);

  // Form State
  const [defaultTtl, setDefaultTtl] = useState(3600);
  const [defaultSecretType, setDefaultSecretType] = useState('Administrator Password');
  const [appName, setAppName] = useState('Secret Flow Portal');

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

    try {
      const updated = await api.updateSettings({
        default_ttl: defaultTtl,
        default_secret_type: defaultSecretType,
        app_name: appName
      });
      setSettings(updated);
      setSuccessMessage('System configuration saved successfully.');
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
          Manage your portal defaults and review system architecture documentation.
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
        {/* System Documentation & How It Works Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5 hover-lift">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">System Architecture &amp; Documentation</h3>
                <p className="text-xs text-slate-500">Learn how Secret Flow handles zero-knowledge encryption, burn-on-read, and security policy.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowDocModal(true)}
              className="px-4 py-2 bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 rounded-xl text-xs font-bold transition-all hover-lift flex items-center gap-1.5 shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>How It Works Documentation</span>
            </button>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>AES-256-GCM Encryption • Burn-on-Read Payload Delivery • Automatic TTL Purging</span>
            </div>
            <button
              type="button"
              onClick={() => setShowDocModal(true)}
              className="text-amber-700 hover:text-amber-800 font-bold text-xs hover:underline"
            >
              Read Docs &rarr;
            </button>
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

        {isAdmin && (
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
        )}
      </form>

      {/* How It Works Documentation Modal */}
      <DocumentationModal isOpen={showDocModal} onClose={() => setShowDocModal(false)} />
    </div>
  );
};
