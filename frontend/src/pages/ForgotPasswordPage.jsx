import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import Logo from '../assets/Logo';
import { forgotPassword } from '../services/authService';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email.trim());
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Unable to process reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <Link to="/" className="inline-block">
          <Logo size="lg" />
        </Link>
        <h2 className="mt-5 text-2xl font-extrabold text-[#142B45]">Reset your password</h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter the email linked to your FinTrack account
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="ft-card p-6 sm:p-8 shadow-card-hover">
          {submitted ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-[#ECFDF7] text-[#16A779] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#142B45]">Check your inbox</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                If an account exists for <span className="font-semibold text-[#142B45]">{email}</span>, we have sent password reset instructions.
              </p>
              <Link to="/login" className="ft-btn-primary mt-6 w-full">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-3 text-sm text-[#DC2626] font-medium">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="reset-email" className="ft-label">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="reset-email"
                    type="email"
                    className="ft-input pl-10"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="ft-btn-primary w-full py-2.5">
                {loading ? 'Sending...' : 'Send Reset Instructions'}
              </button>

              <Link
                to="/login"
                className="flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#142B45] pt-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
