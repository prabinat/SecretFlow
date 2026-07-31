import React, { useState } from 'react';
import { X, CheckCircle2, Clock, Eye, AlertCircle, Copy, ExternalLink, RefreshCw, Flame } from 'lucide-react';
import { SecretMetadata, ReceiptData } from '../types';
import { api } from '../services/api';
import { ConfirmBurnModal } from './ConfirmBurnModal';

interface ReceiptModalProps {
  secret: SecretMetadata | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ secret, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Custom Modal state for Burn confirmation
  const [showBurnConfirm, setShowBurnConfirm] = useState(false);
  const [burnLoading, setBurnLoading] = useState(false);

  if (!secret) return null;

  const fetchReceipt = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.checkSecretStatus(secret.id);
      setReceiptData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to check receipt status');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchReceipt();
  }, [secret]);

  const handleCopy = () => {
    navigator.clipboard.writeText(secret.share_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmBurn = async () => {
    setBurnLoading(true);
    try {
      await api.burnSecret(secret.id);
      setShowBurnConfirm(false);
      await fetchReceipt();
    } catch (err: any) {
      setError(err.message || 'Failed to burn secret link');
    } finally {
      setBurnLoading(false);
    }
  };

  const status = receiptData?.status || secret.status;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-start justify-center p-4 pt-6 pb-12 overflow-y-auto animate-fade-in">
        <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-scale-in flex flex-col mt-2 sm:mt-6 mb-6">
          {/* Header */}
          <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <Eye className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-lg">Secret Receipt &amp; Status</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Status Badge Card */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Current Status</span>
                <div className="mt-1 flex items-center gap-2">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                    status === 'Active'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : status === 'Viewed'
                      ? 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {status === 'Active' && <CheckCircle2 className="w-3.5 h-3.5 mr-1" />}
                    {status === 'Viewed' && <Eye className="w-3.5 h-3.5 mr-1" />}
                    {status === 'Expired' && <Clock className="w-3.5 h-3.5 mr-1" />}
                    {status}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {status === 'Active' && (
                  <button
                    onClick={() => setShowBurnConfirm(true)}
                    disabled={loading}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                    title="Immediately destroy secret link"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Burn Secret</span>
                  </button>
                )}

                <button
                  onClick={fetchReceipt}
                  disabled={loading}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* Details Table */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Secret Key:</span>
                <span className="font-mono text-slate-800 font-bold">{secret.secret_key}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Secret Type:</span>
                <span className="text-slate-800 font-semibold">{secret.secret_type}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Created By:</span>
                <span className="text-slate-800 font-semibold">{secret.created_by_username}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Created Time:</span>
                <span className="text-slate-800">{new Date(secret.created_at).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Expires Time:</span>
                <span className="text-slate-800">{new Date(secret.expiration_time).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Viewed Status:</span>
                <span className="font-semibold text-slate-800">
                  {status === 'Viewed' ? (
                    <span className="text-indigo-600">Yes ({secret.viewed_at ? new Date(secret.viewed_at).toLocaleString() : 'Recently'})</span>
                  ) : (
                    <span className="text-slate-500">No (Payload Unopened)</span>
                  )}
                </span>
              </div>
            </div>

            {/* Secure Link Box */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sharing Link</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={secret.share_url}
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700 truncate"
                />
                <button
                  onClick={handleCopy}
                  className="px-3 py-2 bg-amber-500 text-white rounded-lg text-xs font-semibold hover:bg-amber-600 transition-colors flex items-center gap-1 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
                <a
                  href={secret.share_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
                  title="Open Link"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold text-xs rounded-lg hover:bg-slate-300 transition-colors"
            >
              Close Receipt
            </button>
          </div>
        </div>
      </div>

      {/* Custom ConfirmBurnModal */}
      <ConfirmBurnModal
        isOpen={showBurnConfirm}
        loading={burnLoading}
        onClose={() => setShowBurnConfirm(false)}
        onConfirm={handleConfirmBurn}
      />
    </>
  );
};
