'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { customerApiClient } from '../lib/api';
import { useCustomerAuth, type CustomerUserResponse } from '../lib/auth-context';
import { BRAND } from '../lib/constants';

type AuthMode = 'signin' | 'signup';

const inputClass =
  'w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-stone-400 focus:border-amber-700/50 focus:bg-white focus:ring-4 focus:ring-amber-700/10';
const iconInputClass = `${inputClass} pl-11`;

export function CustomerAuthExperience({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const { login } = useCustomerAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [email, setEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [remember, setRemember] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await customerApiClient.post<{
        accessToken: string;
        user: CustomerUserResponse | null;
        mfaRequired?: boolean;
        requiresMfa?: boolean;
        mfaToken?: string;
        mfaChallengeToken?: string;
      }>('/auth/login', { identifier: identifier.trim(), password: signInPassword, remember });
      if (res.data.mfaRequired || res.data.requiresMfa) {
        const challenge = res.data.mfaToken || res.data.mfaChallengeToken;
        if (challenge) router.push(`/mfa?mfaToken=${encodeURIComponent(challenge)}`);
        else setError('We could not complete sign-in. Please try again.');
        return;
      }
      if (!res.data.user || !res.data.accessToken) {
        setError('We could not complete sign-in. Please try again.');
        return;
      }
      await login(res.data.accessToken, res.data.user);
      router.push('/account');
    } catch {
      setError('We couldn’t sign you in with those details. Check them and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!firstName.trim() || !lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    if (!dateOfBirth || dateOfBirth > new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)) {
      setError('Enter a valid date of birth that is not in the future.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (!consent) {
      setError('Please accept the terms and privacy notice to continue.');
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{12,}$/.test(signUpPassword)) {
      setError('Use at least 12 characters with uppercase, lowercase, a number, and a symbol.');
      return;
    }

    setIsSubmitting(true);
    try {
      await customerApiClient.post('/auth/register', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth,
        email: email.trim().toLowerCase(),
        password: signUpPassword,
        phone: phone.trim() || null,
        consent,
      });
      router.push(`/check-your-email?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch {
      setError('We could not complete sign-up right now. Please check your details and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const beginOAuth = async (provider: 'google' | 'apple') => {
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await customerApiClient.post<{ authUrl: string }>(`/auth/oauth/${provider}/start`);
      window.location.assign(res.data.authUrl);
    } catch {
      setError('Social sign-in is temporarily unavailable. Please try again.');
      setIsSubmitting(false);
    }
  };

  const isSignUp = mode === 'signup';

  return (
    <div className="relative isolate overflow-hidden bg-[#f7f5f0] px-4 py-10 sm:px-6 sm:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-slate-200/70 blur-3xl" />

      <section className="relative mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_32px_100px_-48px_rgba(15,23,42,0.35)] lg:min-h-[690px] lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white sm:p-12 lg:flex">
          <div aria-hidden="true" className="absolute -right-36 -top-32 h-[28rem] w-[28rem] rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-20 -top-16 h-[22rem] w-[22rem] rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-36 -left-36 h-[30rem] w-[30rem] rounded-full bg-amber-500/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 font-serif text-xl font-bold">
                H
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight">{BRAND.NAME}</span>
            </div>
          </div>

          <div className="relative my-14">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Stay a little closer
            </span>
            <h1 className="max-w-md font-serif text-4xl font-medium leading-[1.13] tracking-tight sm:text-5xl">
              {isSignUp ? 'Your next stay starts here.' : 'Welcome back to your haven.'}
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
              {isSignUp
                ? 'Create your account for thoughtful stays, easy reservations, and all your details in one calm place.'
                : 'Sign in to pick up where you left off and keep every detail of your stay close at hand.'}
            </p>
          </div>

          <div className="relative space-y-4 border-t border-white/15 pt-7">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <ShieldCheck className="h-4 w-4 text-amber-200" aria-hidden="true" />
              Thoughtful hospitality, from booking to check-out
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <BadgeCheck className="h-4 w-4 text-amber-200" aria-hidden="true" />
              Your reservations and stay details, all together
            </div>
          </div>
        </aside>

        <div className="px-5 py-7 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 font-serif text-lg font-bold text-white">H</span>
            <span className="font-serif text-lg font-semibold text-slate-900">{BRAND.NAME}</span>
          </div>

          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">Your Haven account</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {isSignUp ? 'Sign up' : 'Good to have you back'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {isSignUp ? 'A few details, then you’re ready to plan your stay.' : 'Sign in to manage your stays and account.'}
            </p>
          </div>

          <div className="mb-7 grid grid-cols-2 rounded-2xl bg-stone-100 p-1.5" role="tablist" aria-label="Account access">
            <button
              id="signin-tab"
              type="button"
              role="tab"
              aria-selected={!isSignUp}
              aria-controls="auth-panel"
              onClick={() => switchMode('signin')}
              className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all ${!isSignUp ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Sign in
            </button>
            <button
              id="signup-tab"
              type="button"
              role="tab"
              aria-selected={isSignUp}
              aria-controls="auth-panel"
              onClick={() => switchMode('signup')}
              className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all ${isSignUp ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Sign up
            </button>
          </div>

          <div id="auth-panel" role="tabpanel" aria-labelledby={isSignUp ? 'signup-tab' : 'signin-tab'}>
            {error && (
              <div id="auth-error" role="alert" aria-live="polite" className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {isSignUp ? (
              <form onSubmit={handleSignUp} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="firstName">
                    First name
                    <div className="relative mt-1.5">
                      <User className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                      <input id="firstName" autoComplete="given-name" required value={firstName} onChange={(event) => setFirstName(event.target.value)} className={iconInputClass} aria-describedby={error ? 'auth-error' : undefined} />
                    </div>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="lastName">
                    Last name
                    <div className="relative mt-1.5">
                      <User className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                      <input id="lastName" autoComplete="family-name" required value={lastName} onChange={(event) => setLastName(event.target.value)} className={iconInputClass} aria-describedby={error ? 'auth-error' : undefined} />
                    </div>
                  </label>
                </div>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="dateOfBirth">
                  Date of birth
                  <div className="relative mt-1.5">
                    <CalendarDays className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                    <input id="dateOfBirth" type="date" autoComplete="bday" required max={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)} value={dateOfBirth} onChange={(event) => setDateOfBirth(event.target.value)} className={iconInputClass} aria-describedby={error ? 'auth-error' : undefined} />
                  </div>
                </label>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="signupEmail">
                  Email address
                  <div className="relative mt-1.5">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                    <input id="signupEmail" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className={iconInputClass} aria-describedby={error ? 'auth-error' : undefined} />
                  </div>
                </label>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="phone">
                  Phone number <span className="font-normal text-slate-400">(optional)</span>
                  <div className="relative mt-1.5">
                    <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                    <input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 555 010 1234" className={iconInputClass} />
                  </div>
                </label>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="signupPassword">
                  Password
                  <div className="relative mt-1.5">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                    <input id="signupPassword" type="password" autoComplete="new-password" required minLength={12} value={signUpPassword} onChange={(event) => setSignUpPassword(event.target.value)} className={iconInputClass} aria-describedby="password-hint" />
                  </div>
                  <span id="password-hint" className="mt-1.5 block text-[11px] font-normal leading-5 text-slate-500">
                    At least 12 characters, with uppercase, lowercase, a number, and a symbol.
                  </span>
                </label>
                <label className="flex items-start gap-2.5 pt-1 text-xs leading-5 text-slate-600">
                  <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 rounded border-stone-300 text-slate-900 focus:ring-slate-700" />
                  <span>
                    I agree to the <Link href="/terms" className="font-semibold text-slate-900 underline underline-offset-2">Terms of Service</Link> and <Link href="/privacy" className="font-semibold text-slate-900 underline underline-offset-2">Privacy Policy</Link>.
                  </span>
                </label>
                <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
                  {isSubmitting ? 'Signing up…' : 'Sign up'}
                  {!isSubmitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />}
                </button>
              </form>
            ) : (
              <>
                <form onSubmit={handleSignIn} className="space-y-4">
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="identifier">
                    Email or phone
                    <div className="relative mt-1.5">
                      <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                      <input id="identifier" type="text" autoComplete="username" required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="you@example.com or phone" className={iconInputClass} />
                    </div>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="signinPassword">
                    Password
                    <div className="relative mt-1.5">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-stone-400" aria-hidden="true" />
                      <input id="signinPassword" type="password" autoComplete="current-password" required value={signInPassword} onChange={(event) => setSignInPassword(event.target.value)} className={iconInputClass} />
                    </div>
                  </label>
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                      <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="rounded border-stone-300 text-slate-900 focus:ring-slate-700" />
                      Remember me
                    </label>
                    <Link href="/forgot-password" className="font-semibold text-slate-700 underline decoration-stone-300 underline-offset-4 hover:text-slate-950">Forgot password?</Link>
                  </div>
                  <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
                    {isSubmitting ? 'Signing in…' : 'Sign in'}
                    {!isSubmitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />}
                  </button>
                </form>
                <div className="my-6 flex items-center gap-4" aria-hidden="true">
                  <span className="h-px flex-1 bg-stone-200" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">Or continue with</span>
                  <span className="h-px flex-1 bg-stone-200" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => beginOAuth('google')} disabled={isSubmitting} className="rounded-xl border border-stone-200 px-3 py-3 text-xs font-semibold text-slate-700 transition hover:border-stone-300 hover:bg-stone-50 disabled:opacity-60">Google</button>
                  <button type="button" onClick={() => beginOAuth('apple')} disabled={isSubmitting} className="rounded-xl border border-stone-200 px-3 py-3 text-xs font-semibold text-slate-700 transition hover:border-stone-300 hover:bg-stone-50 disabled:opacity-60">Apple</button>
                </div>
                <Link href="/otp" className="mt-3 block rounded-xl bg-stone-50 px-3 py-3 text-center text-xs font-semibold text-slate-700 transition hover:bg-stone-100">
                  Sign in with a one-time code
                </Link>
              </>
            )}
          </div>

          <p className="mt-7 border-t border-stone-100 pt-5 text-center text-xs leading-5 text-slate-500">
            {isSignUp ? 'Your details are protected and only used to support your stay.' : 'New to Haven? Choose “Sign up” above to get started.'}
          </p>
        </div>
      </section>
    </div>
  );
}
