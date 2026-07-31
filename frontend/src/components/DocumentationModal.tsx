import React from 'react';
import { X, BookOpen, ShieldCheck, Flame, Lock, Clock, Key, Server, FileText } from 'lucide-react';

interface DocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentationModal: React.FC<DocumentationModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-start justify-center p-4 pt-8 pb-8 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-scale-in max-h-[88vh] flex flex-col my-auto sm:my-6">
        
        {/* Header */}
        <div className="px-8 py-5 bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white flex items-center justify-between shrink-0 border-b border-amber-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-white tracking-tight">System Architecture &amp; How It Works</h3>
              <p className="text-xs text-amber-300/80">Secret Flow Security Engine Documentation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-8 space-y-8 overflow-y-auto flex-1 text-slate-700 text-xs leading-relaxed">
          
          {/* Section 1: Core Overview */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <h4>1. Overview &amp; Zero-Knowledge Principles</h4>
            </div>
            <p className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-slate-600">
              Secret Flow is a self-hosted one-time password and temporary credential sharing platform. It enables technicians and administrators to securely share confidential passwords, API tokens, VPN keys, and client access credentials via single-use encrypted URLs without sending sensitive data over plain email or messaging apps.
            </p>
          </div>

          {/* Section 2: Cryptography & Burn-on-Read */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-amber-50/60 border border-amber-200/80 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-amber-950 font-bold text-xs">
                <Lock className="w-4 h-4 text-amber-600" />
                <span>AES-256-GCM Encryption</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-normal">
                All secret content is encrypted in transit and at rest using native AES-256-GCM cipher encryption. Plaintext passwords are never logged in cleartext anywhere in the system.
              </p>
            </div>

            <div className="p-5 bg-red-50/60 border border-red-200/80 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-red-950 font-bold text-xs">
                <Flame className="w-4 h-4 text-red-600" />
                <span>Burn-on-Read Delivery</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-normal">
                Once a recipient opens a secret link and retrieves the secret, the encrypted ciphertext payload is permanently destroyed from the database. Subsequent visits yield an expired/burned status page.
              </p>
            </div>
          </div>

          {/* Section 3: Step-by-Step Workflow */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
              <FileText className="w-4 h-4 text-amber-600" />
              <h4>2. Step-by-Step Secret Lifecycle</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1 text-center">
                <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-bold text-xs inline-flex items-center justify-center mb-1">1</span>
                <h5 className="font-bold text-slate-900 text-xs">Generate</h5>
                <p className="text-[11px] text-slate-500">Technician creates secret with custom TTL expiration.</p>
              </div>

              <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1 text-center">
                <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-bold text-xs inline-flex items-center justify-center mb-1">2</span>
                <h5 className="font-bold text-slate-900 text-xs">Share Link</h5>
                <p className="text-[11px] text-slate-500">Unique single-use URL sent to client or end user.</p>
              </div>

              <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1 text-center">
                <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-bold text-xs inline-flex items-center justify-center mb-1">3</span>
                <h5 className="font-bold text-slate-900 text-xs">Retrieve</h5>
                <p className="text-[11px] text-slate-500">Recipient accesses link and views decrypted credentials.</p>
              </div>

              <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1 text-center">
                <span className="w-6 h-6 rounded-full bg-red-100 text-red-800 font-bold text-xs inline-flex items-center justify-center mb-1">4</span>
                <h5 className="font-bold text-slate-900 text-xs">Auto Burn</h5>
                <p className="text-[11px] text-slate-500">Payload erased automatically post retrieval or on TTL lapse.</p>
              </div>
            </div>
          </div>

          {/* Section 4: Security & Access Control */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
              <Key className="w-4 h-4 text-amber-600" />
              <h4>3. Access Control &amp; Audit Logging</h4>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <ul className="list-disc pl-4 space-y-1.5 text-slate-600 text-[11px]">
                <li><strong>Role-Based Access Control (RBAC):</strong> Admin, Technician, and Viewer accounts dictate creation, user management, and configuration capabilities.</li>
                <li><strong>Full Security Audit Trail:</strong> System logs all key creation events, IP metadata, retrieval timestamps, and manual link burns in the Audit Logs.</li>
                <li><strong>Session Timeout Inactivity Safeguard:</strong> Automatically logs out inactive technician sessions after 15 minutes of inactivity to protect sensitive workstations.</li>
              </ul>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
          >
            Close Documentation
          </button>
        </div>

      </div>
    </div>
  );
};
