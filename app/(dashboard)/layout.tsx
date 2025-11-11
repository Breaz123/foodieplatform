import Link from 'next/link';
import { ReactNode } from 'react';

import SignOutButton from '@/components/auth/sign-out-button';
import { requireSession } from '@/lib/auth/require-session';

const navigation = [
  { href: '/(dashboard)', label: 'Overzicht' },
  { href: '/(dashboard)/ingredients', label: 'Ingrediënten' },
  { href: '/(dashboard)/recipes', label: 'Recepten' }
];

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession('/(dashboard)');
  const email = session.user.email;

  return (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Dashboard</p>
          <p className="mt-1 text-xs text-slate-500">Beheer je voedingscontent</p>
        </div>
        <nav className="space-y-2 text-sm text-slate-300">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-3 py-2 transition hover:bg-slate-800 hover:text-brand"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-400">
          <p className="font-semibold text-slate-200">Ingelogd als</p>
          <p className="mt-1 break-all text-slate-400">{email ?? 'Onbekende gebruiker'}</p>
        </div>
        <SignOutButton />
      </aside>
      <section className="space-y-8">{children}</section>
    </div>
  );
}

