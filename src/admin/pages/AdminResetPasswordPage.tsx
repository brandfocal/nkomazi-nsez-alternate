import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiClient } from '../services/apiClient';

export const AdminResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError('Missing or invalid password reset token.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await apiClient.resetPassword(token, newPassword);
      setCompleted(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to reset password. Your link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#081B12] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-['Poppins',system-ui,sans-serif]">
      <div
        className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#28B674]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#F2AE37]/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4 hover:opacity-90 transition-opacity" title="Back to Public Website">
            <img
              src="/NSEZ-Horizontal-Logo-white.png"
              alt="Mpumalanga Nkomazi Special Economic Zone"
              className="h-[72px] w-auto object-contain drop-shadow mx-auto"
            />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">
            Set New Password
          </h1>
          <p className="text-xs uppercase tracking-widest text-[#F2AE37] font-semibold">
            Mpumalanga Nkomazi Special Economic Zone Admin Access
          </p>
        </div>

        <div className="bg-[#0D2619] rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {completed ? (
            <div className="text-center py-4">
              <CheckCircle2 size={48} className="text-[#28B674] mx-auto mb-3" />
              <h2 className="text-base font-bold text-white mb-2">Password Updated</h2>
              <p className="text-xs text-white/70 leading-relaxed mb-6">
                Your administrator password has been reset. You can now sign in with your new credentials.
              </p>
              <Link
                to="/admin/login"
                className="inline-flex items-center justify-center gap-2 bg-[#28B674] hover:bg-[#22a166] text-[#023A23] font-bold text-xs uppercase tracking-wider py-2.5 px-5 rounded-lg no-underline transition-colors"
              >
                <ArrowLeft size={14} /> Proceed to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-500/15 border border-red-400/30 text-xs text-red-200 flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                  New Password (min 8 characters)
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3.5 text-white/40" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    minLength={8}
                    className="w-full bg-[#081B12] rounded-lg py-2.5 pl-10 pr-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#28B674] focus:ring-1 focus:ring-[#28B674] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3.5 text-white/40" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    required
                    minLength={8}
                    className="w-full bg-[#081B12] rounded-lg py-2.5 pl-10 pr-4 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#28B674] focus:ring-1 focus:ring-[#28B674] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !token}
                className="w-full mt-2 bg-[#F2AE37] hover:bg-[#e09e2a] text-[#023A23] font-bold text-xs uppercase tracking-wider py-3 px-4 rounded-lg flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Updating Password...' : 'Update Password'}</span>
              </button>

              <div className="text-center pt-2">
                <Link
                  to="/admin/login"
                  className="text-xs text-white/60 hover:text-white inline-flex items-center gap-1.5 no-underline transition-colors"
                >
                  <ArrowLeft size={13} /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
