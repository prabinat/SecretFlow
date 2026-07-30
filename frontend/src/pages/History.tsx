import React, { useState, useEffect } from 'react';
import {
  History as HistoryIcon,
  Search,
  Filter,
  Copy,
  Eye,
  Flame,
  Trash2,
  AlertCircle,
  RefreshCw,
  Clock,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { SecretMetadata } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ReceiptModal } from '../components/ReceiptModal';
import { ConfirmBurnModal } from '../components/ConfirmBurnModal';
import { UserAvatar } from '../components/UserAvatar';

export const HistoryPage: React.FC = () => {
  const [secrets, setSecrets] = useState<SecretMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Selected Secret Modal State
  const [selectedSecret, setSelectedSecret] = useState<SecretMetadata | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Burn Confirmation Modal State
  const [burnTargetId, setBurnTargetId] = useState<number | null>(null);
  const [burnLoading, setBurnLoading] = useState(false);

  const { isViewer } = useAuth();

  const fetchSecrets = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSecrets({
        search: search || undefined,
        status: statusFilter || undefined,
        secret_type: typeFilter || undefined,
        date_range: dateFilter || undefined
      });
      setSecrets(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch history logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecrets();
  }, [statusFilter, typeFilter, dateFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSecrets();
  };

  const handleCopy = (shareUrl: string, key: string) => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const confirmBurn = async () => {
    if (!burnTargetId) return;
    setBurnLoading(true);
    try {
      await api.burnSecret(burnTargetId);
      setBurnTargetId(null);
      fetchSecrets();
    } catch (err: any) {
      setError(err.message || 'Failed to burn secret');
    } finally {
      setBurnLoading(false);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Secret Audit History</h2>
          <p className="text-xs text-slate-500">
            Track created metadata, live view receipts, and expiration timestamps.
          </p>
        </div>

        <button
          onClick={fetchSecrets}
          className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="lg:col-span-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Creator, Type, Key..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-amber-500"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Viewed">Viewed</option>
            <option value="Expired">Expired</option>
            <option value="Failed">Failed</option>
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-amber-500"
          >
            <option value="">All Secret Types</option>
            <option value="Administrator Password">Administrator Password</option>
            <option value="VPN Credentials">VPN Credentials</option>
            <option value="API Token">API Token</option>
            <option value="Client Credential">Client Credential</option>
            <option value="Temporary Access">Temporary Access</option>
            <option value="Other">Other</option>
          </select>

          {/* Date Range Filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-amber-500"
          >
            <option value="">All Time</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </form>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">Created Date</th>
                <th className="py-3 px-6">Created By</th>
                <th className="py-3 px-6">Secret Type</th>
                <th className="py-3 px-6">TTL</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading history logs...
                  </td>
                </tr>
              ) : secrets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No secret history matches your filter criteria.
                  </td>
                </tr>
              ) : (
                secrets.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-medium text-slate-600">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-900 flex items-center gap-2">
                      <UserAvatar username={item.created_by_username} size="xs" />
                      <span>{item.created_by_username}</span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-700 font-medium">
                      {item.secret_type}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-mono">
                      {formatTTL(item.ttl_seconds)}
                    </td>
                    <td className="py-3.5 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : item.status === 'Viewed'
                            ? 'bg-amber-100/80 text-amber-900 border border-amber-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => handleCopy(item.share_url, item.secret_key)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                        title="Copy Share Link"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSelectedSecret(item)}
                        className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-50 rounded transition-colors"
                        title="View Receipt Status"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      {!isViewer && item.status === 'Active' && (
                        <button
                          onClick={() => setBurnTargetId(item.id)}
                          className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded transition-colors"
                          title="Burn Credentials Immediately"
                        >
                          <Flame className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Details Modal */}
      {selectedSecret && (
        <ReceiptModal secret={selectedSecret} onClose={() => setSelectedSecret(null)} />
      )}

      {/* Burn Confirmation Custom Modal */}
      <ConfirmBurnModal
        isOpen={Boolean(burnTargetId)}
        loading={burnLoading}
        onClose={() => setBurnTargetId(null)}
        onConfirm={confirmBurn}
      />
    </div>
  );
};
