import React from 'react';
import { X, BookOpen, ShieldCheck, Flame, Lock, Key, FileText, CheckCircle2 } from 'lucide-react';

interface DocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentationModal: React.FC<DocumentationModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center p-4 pt-8 pb-12 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-scale-in flex flex-col mt-2 sm:mt-6 mb-6">
        
        {/* Header - High Contrast Crisp Styling */}
        <div className="px-8 py-6 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-amber-500/30">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-inner">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-xl text-white tracking-tight leading-tight">How It Works</h3>
              <p className="text-xs text-amber-400 font-bold tracking-wide mt-0.5">
                Secret Flow Security Engine &amp; Workflow Overview
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close Overview"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Area - Spacious Full Page Layout with Single Scrollbar */}
        <div className="p-8 space-y-8 overflow-y-auto flex-1 custom-scrollbar text-slate-700 text-xs leading-relaxed">
          
          {/* Section 1: Overview */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-black text-sm">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
              <h4>1. Overview &amp; Zero-Knowledge Principles</h4>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-slate-700 leading-relaxed font-medium text-xs">
              Secret Flow is a self-hosted one-time password and temporary credential sharing platform. It enables technicians and administrators to securely share confidential passwords, API tokens, VPN keys, and client access credentials via single-use encrypted URLs without sending sensitive data over plain email or messaging apps.
            </div>
          </div>

          {/* Section 2: Cryptography & Burn-on-Read */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-6 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-2.5">
              <div className="flex items-center gap-2.5 text-amber-950 font-black text-sm">
                <Lock className="w-5 h-5 text-amber-600" />
                <span>AES-256-GCM Encryption</span>
              </div>
              <p className="text-slate-700 text-xs leading-relaxed font-medium">
                All secret content is encrypted in transit and at rest using native AES-256-GCM cipher encryption. Plaintext passwords are never logged in cleartext anywhere in the database or server logs.
              </p>
            </div>

            <div className="p-6 bg-red-50/60 border border-red-200 rounded-2xl space-y-2.5">
              <div className="flex items-center gap-2.5 text-red-950 font-black text-sm">
                <Flame className="w-5 h-5 text-red-600" />
                <span>Burn-on-Read Delivery</span>
              </div>
              <p className="text-slate-700 text-xs leading-relaxed font-medium">
                Once a recipient opens a secret link and retrieves the payload, the encrypted ciphertext is permanently destroyed from the database. Subsequent visits yield an expired/burned status page.
              </p>
            </div>
          </div>

          {/* Section 3: Step-by-Step Workflow */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-black text-sm">
              <FileText className="w-5 h-5 text-amber-600" />
              <h4>2. Step-by-Step Secret Lifecycle</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2 text-center shadow-sm">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-extrabold text-sm inline-flex items-center justify-center mb-1">1</span>
                <h5 className="font-bold text-slate-900 text-xs">Generate</h5>
                <p className="text-[11px] text-slate-500 leading-normal">Technician creates secret with custom TTL expiration.</p>
              </div>

              <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2 text-center shadow-sm">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-extrabold text-sm inline-flex items-center justify-center mb-1">2</span>
                <h5 className="font-bold text-slate-900 text-xs">Share Link</h5>
                <p className="text-[11px] text-slate-500 leading-normal">Unique single-use URL sent to client or end user.</p>
              </div>

              <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2 text-center shadow-sm">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-extrabold text-sm inline-flex items-center justify-center mb-1">3</span>
                <h5 className="font-bold text-slate-900 text-xs">Retrieve</h5>
                <p className="text-[11px] text-slate-500 leading-normal">Recipient accesses link and views decrypted credentials.</p>
              </div>

              <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2 text-center shadow-sm">
                <span className="w-8 h-8 rounded-xl bg-red-100 text-red-900 font-extrabold text-sm inline-flex items-center justify-center mb-1">4</span>
                <h5 className="font-bold text-slate-900 text-xs">Auto Burn</h5>
                <p className="text-[11px] text-slate-500 leading-normal">Payload erased automatically post retrieval or on TTL lapse.</p>
              </div>
            </div>
          </div>

          {/* Section 4: Security & Access Control */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-black text-sm">
              <Key className="w-5 h-5 text-amber-600" />
              <h4>3. Access Control &amp; Audit Logging</h4>
            </div>
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <ul className="space-y-2 text-slate-700 text-xs">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Role-Based Access Control (RBAC):</strong> Admin, Technician, and Viewer accounts dictate creation, user management, and configuration capabilities.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Full Security Audit Trail:</strong> System logs all key creation events, IP metadata, retrieval timestamps, and manual link burns in the Audit Logs.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Session Timeout Inactivity Safeguard:</strong> Automatically logs out inactive technician sessions after a period of inactivity to protect sensitive workstations.</span>
                </li>
              </ul>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
          >
            Close Overview
          </button>
        </div>

      </div>
    </div>
  );
};
