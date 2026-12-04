'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PasswordRecoveryPage() {
  const [email, setEmail] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isSuccess, setIsSuccess] = React.useState(false);

  const supabase = createClient();

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (resetError) throw resetError;
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch recovery instructions.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#15191A] bg-grid-pattern flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center justify-center group mb-4">
          <div className="rounded-2xl bg-[#102F35] border border-white/15 px-5 py-2.5 flex items-center justify-center shadow-sm group-hover:border-[#65A88A]/60 transition-all">
            <Image
              unoptimized
                src="/images/brand/edc-logo-white.png"
              alt="EDC HITAM Official Logo"
              width={148}
              height={69}
              className="h-10 w-auto object-contain"
              priority
            />
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#F3F6F7] tracking-tight font-heading">
          Recover Account
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#9CB0B8]">
          Enter your registered college or official email address to receive password reset instructions
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <Card className="border-white/15 bg-[#102F35] shadow-2xl rounded-2xl p-6 sm:p-8 text-white">
          {isSuccess ? (
            <div className="text-center py-6 space-y-4">
              <div className="inline-flex p-3 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-[#F3F6F7] font-heading">Recovery Email Sent</h3>
              <p className="text-xs sm:text-sm text-[#9CB0B8] max-w-sm mx-auto leading-relaxed">
                If an account exists for <strong className="text-white">{email}</strong>, a password reset link has been dispatched. Please check your inbox and spam folder.
              </p>
              <div className="pt-2">
                <Link
                  href="/auth/login"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white text-[#0B0F12] hover:bg-white/90 text-xs font-semibold transition-colors"
                >
                  Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRecovery} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-[#E4ECEF] block mb-1">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rollno@hitam.org"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#070D10] border border-white/15 rounded-xl text-xs text-white placeholder-white/35 focus:outline-none focus:border-emerald-400 font-mono"
                  />
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" variant="white-primary" size="md" isLoading={isLoading} className="w-full justify-center text-xs py-3">
                  Send Recovery Link
                </Button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9CB0B8] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
