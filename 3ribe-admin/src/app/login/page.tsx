'use client';

import React, { useState } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Shield, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [isResetView, setIsResetView] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setIsLoading(false);
    }
    // On success, AuthProvider will detect the change and redirect
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccessMsg('Password reset link sent to your email.');
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-sm p-8 flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 bg-foreground text-background flex items-center justify-center rounded-sm">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-sm tracking-[0.3em] uppercase font-semibold">
              3ribe System
            </h1>
            <p className="text-[10px] tracking-widest text-foreground/50 uppercase">
              Secure Access Required
            </p>
          </div>
        </div>

        {/* Forms */}
        {!isResetView ? (
          <form onSubmit={handleSignIn} className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div className="space-y-2">
                <label className="text-[10px] tracking-widest uppercase text-foreground/60">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-foreground/5 border border-foreground/10 px-4 py-3 text-sm focus:outline-none focus:border-foreground/30 transition-colors"
                  placeholder="admin@3ribe.com"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] tracking-widest uppercase text-foreground/60">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsResetView(true);
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className="text-[10px] tracking-wider text-foreground/40 hover:text-foreground transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-foreground/5 border border-foreground/10 px-4 py-3 text-sm focus:outline-none focus:border-foreground/30 transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="text-[10px] text-red-500 tracking-wider bg-red-500/10 p-3 text-center border border-red-500/20">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-foreground text-background py-4 text-[11px] tracking-[0.2em] uppercase font-semibold hover:bg-foreground/90 transition-colors flex items-center justify-center disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-6">
            <div className="space-y-2">
              <label className="text-[10px] tracking-widest uppercase text-foreground/60">
                Email for Recovery
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-foreground/5 border border-foreground/10 px-4 py-3 text-sm focus:outline-none focus:border-foreground/30 transition-colors"
                placeholder="admin@3ribe.com"
              />
            </div>

            {error && (
              <div className="text-[10px] text-red-500 tracking-wider bg-red-500/10 p-3 text-center border border-red-500/20">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="text-[10px] text-emerald-600 tracking-wider bg-emerald-500/10 p-3 text-center border border-emerald-500/20">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-foreground text-background py-4 text-[11px] tracking-[0.2em] uppercase font-semibold hover:bg-foreground/90 transition-colors flex items-center justify-center disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reset Link'}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsResetView(false);
                setError(null);
                setSuccessMsg(null);
              }}
              className="text-[10px] tracking-wider text-foreground/50 hover:text-foreground uppercase transition-colors text-center w-full mt-2"
            >
              Back to Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
