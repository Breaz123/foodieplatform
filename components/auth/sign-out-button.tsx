'use client';

import { useState, useTransition } from 'react';

import { useRouter } from 'next/navigation';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function SignOutButton() {
  const router = useRouter();
  const [isSubmitting, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = () => {
    setError(null);
    startTransition(() => {
      const supabase = createSupabaseBrowserClient();
      supabase.auth
        .signOut()
        .then(({ error: signOutError }) => {
          if (signOutError) {
            setError(signOutError.message);
            return;
          }
          router.push('/(auth)/login');
          router.refresh();
        })
        .catch((unknownError) => {
          console.error(unknownError);
          setError('Afmelden is niet gelukt. Vernieuw de pagina.');
        });
    });
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleSignOut}
        className="w-full rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:border-brand hover:bg-slate-800 hover:text-brand disabled:opacity-70"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Bezig met afmelden...' : 'Afmelden'}
      </button>
      {error ? <p className="text-xs text-rose-400">{error}</p> : null}
    </div>
  );
}

