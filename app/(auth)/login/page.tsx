'use client';

import { useState, useTransition } from 'react';

import { useSearchParams } from 'next/navigation';

import { requestMagicLinkAction } from './actions';

export default function LoginPage() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isSubmitting = status === 'loading' || isPending;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setErrorMessage(null);

    startTransition(() => {
      requestMagicLinkAction({ email, redirectTo })
        .then((result) => {
          if (result.success) {
            setStatus('sent');
          } else {
            setStatus('error');
            setErrorMessage(result.error ?? 'Onbekende fout');
          }
        })
        .catch((error) => {
          console.error(error);
          setStatus('error');
          setErrorMessage('Magische link verzenden is niet gelukt. Probeer het later opnieuw.');
        });
    });
  };

  return (
    <div className="mx-auto flex h-full max-w-md flex-col justify-center space-y-10">
      <div className="space-y-3 text-center">
        <h1 className="text-2xl font-semibold text-brand-foreground">Inloggen</h1>
        <p className="text-sm text-slate-400">
          Vul je e-mailadres in om een magische link voor het influencer-dashboard te ontvangen.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-800 p-6">
        <label className="flex flex-col space-y-2 text-left text-sm text-slate-300">
          E-mailadres
          <input
            className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-100 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/40"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <button
          type="submit"
          className="flex w-full items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Versturen...' : 'Verstuur magische link'}
        </button>
        {status === 'sent' ? (
          <p className="text-center text-sm text-emerald-400">Controleer je inbox voor de link.</p>
        ) : null}
        {status === 'error' ? (
          <p className="text-center text-sm text-rose-400">
            {errorMessage ?? 'Er ging iets mis. Probeer het later opnieuw.'}
          </p>
        ) : null}
      </form>
    </div>
  );
}

