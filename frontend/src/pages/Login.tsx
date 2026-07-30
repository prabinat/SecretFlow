import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, User, AlertCircle, KeyRound, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { SecretFlowLogo } from '../components/SecretFlowLogo';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in both username and password');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.login(username, password);
      login(res.access_token, res.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/70 via-white to-yellow-50/60 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden text-slate-800">
      {/* Background Decorative Gold Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full bg-white border border-amber-200/80 rounded-3xl shadow-2xl shadow-amber-500/10 overflow-hidden grid grid-cols-1 lg:grid-cols-2 relative z-10">

        {/* Left Side: Rich Warm Gold Hero Banner */}
        <div className="relative hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-600 text-slate-950 overflow-hidden">
          <div className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-overlay" style={{ backgroundImage: "url('/security_hero.png')" }} />

          {/* Top Logo */}
          <div className="relative z-10 flex items-center gap-3">
            <SecretFlowLogo size="lg" />
            <div>
              <h2 className="font-black text-slate-950 text-xl leading-tight">Secret Flow</h2>
              <p className="text-[11px] text-slate-900 font-extrabold uppercase tracking-wider">Security Portal</p>
            </div>
          </div>

          {/* Middle Banner Info */}
          <div className="relative z-10 space-y-3 my-auto py-12">
            <h3 className="text-3xl font-black text-slate-950 leading-tight tracking-tight">
              One-Time Password &amp; Secret Sharing Portal
            </h3>

            <p className="text-sm text-slate-900 font-medium leading-relaxed max-w-md">
              Generate secure temporary credential links for client accounts and internal operations.
            </p>
          </div>

          <div className="relative z-10 text-[11px] font-bold text-slate-900/80 uppercase tracking-widest">
            Self-Hosted Security Engine
          </div>
        </div>

        {/* Right Side: Clean White Login Form */}
        <div className="p-8 lg:p-12 flex flex-col justify-center bg-white">
          {/* Mobile Header Logo */}
          <div className="text-center lg:hidden mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-500 to-amber-600 flex items-center justify-center text-slate-950 mx-auto shadow-xl mb-3">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Secret Flow Portal</h1>
            <p className="text-xs text-slate-500 mt-1">Internal Management Portal</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Sign In</h2>
            <p className="text-xs text-slate-500 mt-1">Enter your account credentials to access the portal</p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-amber-500/25 transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* OpsSphereTech Marketing Link */}
          <div className="mt-8 pt-4 border-t border-slate-100 text-center">
            <a
              href="https://opsspheretech.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors group"
            >
              <span>Setup by OpsSphereTech</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
