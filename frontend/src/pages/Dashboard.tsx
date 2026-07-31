import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  KeyRound,
  CheckCircle2,
  Eye,
  Clock,
  Plus,
  Copy,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  Check
} from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { ReceiptModal } from '../components/ReceiptModal';
import { PasswordGenerator } from '../components/PasswordGenerator';
import { DashboardStats, SecretMetadata, SecretCreateResult } from '../types';
import { api } from '../services/api';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSecret, setSelectedSecret] = useState<SecretMetadata | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick Create Secret State
  const [quickPayload, setQuickPayload] = useState('');
  const [quickCategory, setQuickCategory] = useState('Administrator Password');
  const [quickTtl, setQuickTtl] = useState(3600);
  const [quickCreating, setQuickCreating] = useState(false);
  const [quickResult, setQuickResult] = useState<SecretCreateResult | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [quickCopied, setQuickCopied] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPayload.trim()) return;

    setQuickCreating(true);
    setQuickResult(null);
    setQuickError(null);
    try {
      const result = await api.createSecret({
        secret_content: quickPayload,
        secret_type: quickCategory,
        ttl: quickTtl
      });
      setQuickResult(result);
      setQuickPayload('');
      fetchStats();
    } catch (err: any) {
      setQuickError(err.message || 'Failed to generate secret link');
    } finally {
      setQuickCreating(false);
    }
  };

  const handleCopy = (shareUrl: string, key: string) => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleQuickCopy = () => {
    if (quickResult) {
      navigator.clipboard.writeText(quickResult.share_url);
      setQuickCopied(true);
      setTimeout(() => setQuickCopied(false), 2000);
    }
  };

  const formatTTL = (seconds: number) => {
    if (seconds === 900) return '15 Mins';
    if (seconds === 3600) return '1 Hour';
    if (seconds === 14400) return '4 Hours';
    if (seconds === 86400) return '24 Hours';
    if (seconds === 604800) return '7 Days';
    return `${Math.round(seconds / 3600)} Hours`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center gap-3 text-slate-500 font-medium">
          <RefreshCw className="w-5 h-5 animate-spin text-amber-600" />
          <span>Loading Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Security Workspace</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Single-use credential generation &amp; access status monitoring
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchStats}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200">
          {error}
        </div>
      )}

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Active Links"
          value={stats?.active_secrets || 0}
          icon={CheckCircle2}
          colorTheme="emerald"
          subtitle="Awaiting recipient retrieval"
        />
        <StatCard
          title="Retrieved / Viewed"
          value={stats?.viewed_secrets || 0}
          icon={Eye}
          colorTheme="gold"
          subtitle="Payload erased on read"
        />
        <StatCard
          title="Expired Links"
          value={stats?.expired_secrets || 0}
          icon={Clock}
          colorTheme="amber"
          subtitle="Duration lapsed or burned"
        />
        <StatCard
          title="Total Links Created"
          value={stats?.total_secrets || 0}
          icon={KeyRound}
          colorTheme="yellow"
          subtitle="All time total links created"
        />
      </div>

      {/* Side-by-Side Interactive Tools: Password Generator & Quick Secret Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Password Generator Widget */}
        <PasswordGenerator
          onSelectPassword={(pwd) => {
            setQuickPayload(pwd);
          }}
        />

        {/* Quick One-Time Secret Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Create Secure Link</h4>
                <p className="text-[11px] text-slate-500">Encrypt payload with single-use delivery</p>
              </div>
            </div>

            {quickResult ? (
              /* Success Result Box */
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 mt-4">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Secure Link Generated!</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={quickResult.share_url}
                    className="flex-1 px-3 py-2 bg-white border border-emerald-200 rounded-lg text-xs font-mono text-slate-800 truncate"
                  />
                  <button
                    onClick={handleQuickCopy}
                    className="px-3 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors shrink-0 flex items-center gap-1"
                  >
                    {quickCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{quickCopied ? 'Copied' : 'Copy Link'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickResult(null)}
                  className="text-xs text-amber-700 hover:underline font-medium"
                >
                  Create another secret link
                </button>
              </div>
            ) : (
              /* Input Form */
              <form onSubmit={handleQuickSubmit} className="space-y-4 mt-4">
                <div>
                  <textarea
                    required
                    rows={3}
                    value={quickPayload}
                    onChange={(e) => setQuickPayload(e.target.value)}
                    placeholder="Enter password or secret text to share..."
                    className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Category</label>
                    <select
                      value={quickCategory}
                      onChange={(e) => setQuickCategory(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                    >
                      <option value="Administrator Password">Administrator Password</option>
                      <option value="VPN Credentials">VPN Credentials</option>
                      <option value="API Token">API Token</option>
                      <option value="Client Credential">Client Credential</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Expiration</label>
                    <select
                      value={quickTtl}
                      onChange={(e) => setQuickTtl(parseInt(e.target.value, 10))}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                    >
                      <option value={900}>15 Minutes</option>
                      <option value={3600}>1 Hour</option>
                      <option value={86400}>24 Hours</option>
                      <option value={604800}>7 Days</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={quickCreating}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{quickCreating ? 'Generating Link...' : 'Generate Secure Link'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">Recent Link Activity</h3>
          <NavLink to="/history" className="text-xs font-semibold text-amber-700 hover:text-amber-800">
            View All History &rarr;
          </NavLink>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Date</th>
                <th className="py-3 px-6">Created By</th>
                <th className="py-3 px-6">Secret Type</th>
                <th className="py-3 px-6">TTL</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {!stats?.recent_activity || stats.recent_activity.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No secret creation activity recorded yet.
                  </td>
                </tr>
              ) : (
                stats.recent_activity.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-medium text-slate-600">
                      {new Date(item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-800">
                      {item.created_by_username}
                    </td>
                    <td className="py-3.5 px-6 text-slate-700 font-medium">
                      {item.secret_type}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-mono">
                      {formatTTL(item.ttl_seconds)}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : item.status === 'Viewed'
                          ? 'bg-amber-100/80 text-amber-900 border border-amber-300'
                          : 'bg-slate-100 text-slate-700 border border-slate-300'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleCopy(item.share_url, item.secret_key)}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedKey === item.secret_key ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        onClick={() => setSelectedSecret(item)}
                        className="px-2.5 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Status Modal */}
      {selectedSecret && (
        <ReceiptModal secret={selectedSecret} onClose={() => setSelectedSecret(null)} />
      )}
    </div>
  );
};
