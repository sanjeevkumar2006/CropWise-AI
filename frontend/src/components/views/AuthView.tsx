import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Sprout,
  Sparkles,
  Shield,
  User,
  ArrowRight,
  Lock,
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AuthView: React.FC = () => {
  const { login, register, loginDemo } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Login fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState('Gujarat');
  const [district, setDistrict] = useState('Anand');
  const [role, setRole] = useState<'farmer' | 'admin'>('farmer');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (isRegister) {
        await register({
          username,
          password,
          email,
          full_name: fullName,
          phone,
          state,
          district,
          role
        });
      } else {
        await login(username, password);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (demoRole: 'farmer' | 'admin') => {
    setLoading(true);
    setErrorMsg('');
    try {
      await loginDemo(demoRole);
    } catch (err: any) {
      setErrorMsg(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-950 flex flex-col justify-center items-center p-4 sm:p-6 selection:bg-emerald-500 selection:text-white">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-10 left-10 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-green-400 text-white shadow-lg shadow-emerald-500/30">
            <Sprout className="h-8 w-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            CropWise AI
          </h1>
          <p className="text-xs sm:text-sm text-emerald-200">
            Policy-Based Crop Decision Support System
          </p>
        </div>

        {/* 1-Click Instant Demo Login Card */}
        <div className="rounded-2xl bg-emerald-800/50 border border-emerald-500/30 p-4 backdrop-blur-md space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
            <Sparkles className="h-4 w-4 text-yellow-300" />
            <span>Instant Demo Evaluation Access:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoSignIn('farmer')}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-white font-bold py-2 px-3 text-xs shadow-xs transition-all"
            >
              <User className="h-3.5 w-3.5" />
              <span>Demo Farmer</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoSignIn('admin')}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-white font-bold py-2 px-3 text-xs shadow-xs transition-all"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Demo Admin</span>
            </button>
          </div>
        </div>

        {/* Main Auth Form Card */}
        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="flex border-b border-slate-100 pb-3">
            <button
              onClick={() => { setIsRegister(false); setErrorMsg(''); }}
              className={`flex-1 text-center pb-2 text-xs font-bold transition-colors ${
                !isRegister
                  ? 'border-b-2 border-emerald-600 text-emerald-700'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegister(true); setErrorMsg(''); }}
              className={`flex-1 text-center pb-2 text-xs font-bold transition-colors ${
                isRegister
                  ? 'border-b-2 border-emerald-600 text-emerald-700'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Register New Farmer
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {isRegister && (
              <>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Ramesh Patel"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    placeholder="farmer@cropwise.ai"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">District</label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e: any) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                  >
                    <option value="farmer">Farmer (Agronomic Decision User)</option>
                    <option value="admin">Administrator (Policy & System Manager)</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Username or Email *</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                placeholder={isRegister ? 'Choose a unique username' : 'ramesh or admin'}
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Password *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : isRegister ? 'Complete Registration' : 'Sign In to CropWise AI'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-[11px] text-slate-400">
            Protected with role-based access control & expert rule engine.
          </div>
        </div>
      </div>
    </div>
  );
};
