import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Warehouse,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export const AuthScreen: React.FC = () => {
  const { login, register } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState<string>('rodrigo.mendoza@emeraldagro.ph');
  const [password, setPassword] = useState<string>('CoopGuard@2026');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Register extra fields
  const [fullName, setFullName] = useState<string>('Rodrigo Mendoza');
  const [farmName, setFarmName] = useState<string>('Emerald Ridge Poultry Estate');
  const [confirmPassword, setConfirmPassword] = useState<string>('CoopGuard@2026');
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  // Field validation touched states & errors
  const [emailTouched, setEmailTouched] = useState<boolean>(false);
  const [passTouched, setPassTouched] = useState<boolean>(false);
  const [confirmTouched, setConfirmTouched] = useState<boolean>(false);
  const [forgotModal, setForgotModal] = useState<boolean>(false);
  const [resetSent, setResetSent] = useState<boolean>(false);

  // Validation rules
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailValid = emailRegex.test(email.trim());
  const isPasswordValid = password.length >= 6;
  const isPasswordMatch = mode === 'login' || password === confirmPassword;

  const isFormValid =
    mode === 'login'
      ? isEmailValid && isPasswordValid
      : isEmailValid && isPasswordValid && isPasswordMatch && fullName.trim().length > 1 && farmName.trim().length > 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    if (mode === 'login') {
      login(email, rememberMe);
    } else {
      register(fullName, farmName, email);
    }
  };

  const handleQuickDemoFill = () => {
    setEmail('rodrigo.mendoza@emeraldagro.ph');
    setPassword('CoopGuard@2026');
    setFullName('Rodrigo Mendoza');
    setFarmName('Emerald Ridge Poultry Estate');
    setConfirmPassword('CoopGuard@2026');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 text-slate-800 p-4 flex flex-col justify-between select-none">
      {/* Brand Header */}
      <div className="pt-4 pb-2 text-center">
        <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center mx-auto mb-2.5 shadow-xs text-2xl">
          🐔
        </div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2">
          <span>CoopGuard</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
          Poultry Barn Sensor Monitoring & AI Health Dashboard
        </p>
      </div>

      {/* Main Auth Form Container */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4 my-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h2 className="text-sm font-bold text-slate-900">
            {mode === 'login' ? 'Farmer Sign In' : 'New Farm Registration'}
          </h2>
          <button
            type="button"
            onClick={handleQuickDemoFill}
            className="text-[11px] bg-slate-50 hover:bg-slate-100 text-emerald-700 px-2 py-1 rounded-lg font-semibold flex items-center gap-1 border border-slate-200 transition-colors"
          >
            <Sparkles className="w-3 h-3 text-emerald-600" />
            <span>Fill Demo</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Full Name & Farm Name (Register only) */}
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rodrigo Mendoza"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Farm Name
                </label>
                <div className="relative">
                  <Warehouse className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Emerald Ridge Poultry Estate"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email field */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="auth-email-input"
                type="email"
                required
                placeholder="farmer@domain.com"
                value={email}
                onBlur={() => setEmailTouched(true)}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-slate-50 border rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-hidden ${
                  emailTouched && !isEmailValid
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-300 focus:border-emerald-500'
                }`}
              />
            </div>
            {emailTouched && !isEmailValid && (
              <div className="flex items-center gap-1 text-[11px] text-red-600 mt-1">
                <AlertCircle className="w-3 h-3" />
                <span>Please enter a valid email</span>
              </div>
            )}
          </div>

          {/* Password field */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="auth-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onBlur={() => setPassTouched(true)}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full bg-slate-50 border rounded-xl pl-9 pr-9 py-2 text-xs text-slate-900 focus:outline-hidden ${
                  passTouched && !isPasswordValid
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-300 focus:border-emerald-500'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passTouched && !isPasswordValid && (
              <div className="flex items-center gap-1 text-[11px] text-red-600 mt-1">
                <AlertCircle className="w-3 h-3" />
                <span>Password must be at least 6 characters</span>
              </div>
            )}
          </div>

          {/* Confirm Password (Register only) */}
          {mode === 'register' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onBlur={() => setConfirmTouched(true)}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full bg-slate-50 border rounded-xl pl-9 pr-9 py-2 text-xs text-slate-900 focus:outline-hidden ${
                    confirmTouched && !isPasswordMatch
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-300 focus:border-emerald-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmTouched && !isPasswordMatch && (
                <div className="flex items-center gap-1 text-[11px] text-red-600 mt-1">
                  <AlertCircle className="w-3 h-3" />
                  <span>Passwords do not match</span>
                </div>
              )}
            </div>
          )}

          {/* Remember Me & Forgot Password */}
          {mode === 'login' && (
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 accent-emerald-600 rounded"
                />
                <span>Remember Me</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotModal(true)}
                className="text-emerald-700 hover:underline font-semibold"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {/* Submit Button */}
          <button
            id="auth-submit-btn"
            type="submit"
            disabled={!isFormValid}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-bold rounded-xl text-xs transition-colors shadow-xs mt-2 flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{mode === 'login' ? 'Log In to CoopGuard' : 'Create Farm Account'}</span>
          </button>
        </form>

        {/* Offline Note */}
        <p className="text-xs text-slate-500 text-center leading-relaxed px-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          Data is automatically cached so you can monitor your barns even in remote areas with low connectivity.
        </p>

        {/* Switch Mode Link */}
        <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-600">
          {mode === 'login' ? (
            <span>
              New farm?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-emerald-700 font-semibold hover:underline"
              >
                Register Barn
              </button>
            </span>
          ) : (
            <span>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-emerald-700 font-semibold hover:underline"
              >
                Log In
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Forgot Password Dialog */}
      {forgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xs w-full p-4 shadow-xl space-y-3 animate-in fade-in zoom-in-95 text-xs">
            <h4 className="text-sm font-bold text-slate-900">Reset Password</h4>
            {resetSent ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 space-y-1">
                <div className="font-bold">Reset Email Sent</div>
                <div className="text-xs">
                  Check {email} for instructions to reset your password.
                </div>
              </div>
            ) : (
              <div>
                <p className="text-slate-600 text-xs mb-2">
                  Enter your email address to receive password reset instructions:
                </p>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-900 mb-2 focus:outline-hidden focus:border-emerald-500"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setForgotModal(false);
                  setResetSent(false);
                }}
                className="px-3.5 py-1.5 text-slate-500 hover:text-slate-800 font-semibold"
              >
                Close
              </button>
              {!resetSent && (
                <button
                  type="button"
                  onClick={() => setResetSent(true)}
                  className="px-3.5 py-1.5 bg-emerald-600 text-white font-bold rounded-xl"
                >
                  Send Link
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
