import React, { useState, useEffect } from 'react';
import {
  History as HistoryIcon,
  Search,
  Filter,
  Copy,
  Eye,
  Trash2,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Flame
} from 'lucide-react';
import { ReceiptModal } from '../components/ReceiptModal';
import { SecretMetadata } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const HistoryPage: React.FC = () => {
  const [secrets, setSecrets] = useState<SecretMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const [selectedSecret, setSelectedSecret] = useState<SecretMetadata | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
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
      setError(err.message || 'Failed to fetch secrets history');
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

  const handleBurn = async (id: number) => {
    if (!window.confirm('Are you sure you want to burn this secret payload immediately?')) {
      return;
    }
    try {
      await api.burnSecret(id);
      fetchSecrets();
    } catch (err: any) {
      alert(err.message || 'Failed to burn secret');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this local metadata record?')) {
      return;
    }
    try {
      await api.deleteSecret(id);
      fetchSecrets();
    } catch (err: any) {
      alert(err.message || 'Failed to delete record');
    }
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
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="flex-1 min-w-[240px] relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Creator, Type, Key, or Recipient..."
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

          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Apply Filters</span>
          </button>
        </form>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">ID</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6">Created By</th>
                <th className="py-3 px-6">Created</th>
                <th className="py-3 px-6">Expires</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Link</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {secrets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No secret records match your current filter parameters.
                  </td>
                </tr>
              ) : (
                secrets.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-mono font-bold text-slate-400">
                      #{item.id}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-800">
                      {item.secret_type}
                    </td>
                    <td className="py-3.5 px-6 text-slate-700 font-medium">
                      {item.created_by_username}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {new Date(item.expiration_time).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : item.status === 'Viewed'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-[11px] text-slate-500 max-w-[150px] truncate">
                      {item.secret_key}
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
                          onClick={() => handleBurn(item.id)}
                          className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded transition-colors"
                          title="Burn Payload Immediately"
                        >
                          <Flame className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {!isViewer && (
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                          title="Delete Local Metadata Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Modal */}
      {selectedSecret && (
        <ReceiptModal secret={selectedSecret} onClose={() => setSelectedSecret(null)} />
      )}
    </div>
  );
};
