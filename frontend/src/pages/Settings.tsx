import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, Server, BookOpen, ExternalLink, ShieldCheck, Tag, Cpu, Lock, Flame, Clock, Key, FileText, Check } from 'lucide-react';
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

  const systemFeatures = [
    { title: 'AES-256 Payload Encryption', desc: 'Zero-knowledge Fernet cipher storage', icon: Lock, status: 'ACTIVE' },
    { title: 'Burn-on-Read Delivery', desc: 'Instant single-use payload destruction', icon: Flame, status: 'ACTIVE' },
    { title: 'Configurable TTL Purging', desc: 'Auto expiration from 15m to 7 days', icon: Clock, status: 'ACTIVE' },
    { title: 'Idle Session Safeguard', desc: '15-minute inactivity timeout auto-logout', icon: ShieldCheck, status: 'ACTIVE' },
    { title: 'Entropy Password Generator', desc: 'Customizable length & symbol toggles', icon: Key, status: 'ACTIVE' },
    { title: 'Role-Based Access (RBAC)', desc: 'Admin, Technician, & Viewer roles', icon: Cpu, status: 'ACTIVE' },
    { title: 'Security Audit Logging', desc: 'IP metadata, creation & retrieval logs', icon: FileText, status: 'ACTIVE' },
    { title: 'Self-Hosted Native Engine', desc: 'Zero third-party API dependencies', icon: Server, status: 'ACTIVE' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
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

      {/* Application Versioning & Info Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 text-slate-950 rounded-2xl p-6 shadow-md relative overflow-hidden text-slate-950">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:12px_12px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-slate-950/20 backdrop-blur-sm border border-slate-950/20 flex items-center justify-center text-slate-950 shrink-0">
              <Tag className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-950 leading-tight">Secret Flow Portal</h3>
                <span className="px-2 py-0.5 rounded-full bg-slate-950 text-amber-400 text-xs font-mono font-bold shadow-sm">
                  v1.2.0
                </span>
              </div>
              <p className="text-xs text-slate-900 font-semibold mt-0.5">
                Self-Hosted One-Time Password &amp; Credential Engine • Release v1.2.0-STABLE
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-slate-950/15 backdrop-blur-sm text-slate-950 text-xs font-bold border border-slate-950/20 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse" />
              <span>Production Build</span>
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* System Architecture & Workflow Box */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4 hover-lift">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">System Architecture &amp; Workflow</h3>
                <p className="text-xs text-slate-500">Learn how Secret Flow handles zero-knowledge encryption, burn-on-read delivery, and security policies.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowDocModal(true)}
              className="px-4 py-2.5 bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 rounded-xl text-xs font-bold transition-all hover-lift flex items-center gap-2 shrink-0 shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>How It Works</span>
            </button>
          </div>
        </div>

        {/* System Features & Capabilities Grid */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-5 hover-lift">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Active Features &amp; Modules</h3>
              <p className="text-xs text-slate-500">Comprehensive list of security mechanisms enabled in this installation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {systemFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="p-3.5 bg-slate-50/70 border border-slate-200/80 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-amber-100/80 text-amber-800 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-slate-900 truncate">{feat.title}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{feat.desc}</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    <span>{feat.status}</span>
                  </span>
                </div>
              );
            })}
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

      {/* How It Works Overview Modal */}
      <DocumentationModal isOpen={showDocModal} onClose={() => setShowDocModal(false)} />
    </div>
  );
};
