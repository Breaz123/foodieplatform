'use client';

import { useState, useTransition } from 'react';

type DownloadRecipePdfButtonProps = {
  recipeId: string;
  className?: string;
  children?: React.ReactNode;
};

type DownloadState = 'idle' | 'loading' | 'success' | 'error';

export default function DownloadRecipePdfButton({
  recipeId,
  className,
  children
}: DownloadRecipePdfButtonProps) {
  const [state, setState] = useState<DownloadState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isLoading = state === 'loading' || isPending;

  const handleDownload = () => {
    setState('loading');
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch(`/api/recipes/${recipeId}/pdf`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          },
          cache: 'no-store'
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(payload?.error ?? `Aanvraag mislukt met status ${response.status}`);
        }

        const data = (await response.json()) as { signedUrl: string };
        if (!data.signedUrl) {
          throw new Error('PDF-handtekening in antwoord ontbreekt.');
        }

        window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
        setState('success');
      } catch (downloadError) {
        console.error(downloadError);
        setError(downloadError instanceof Error ? downloadError.message : 'Onbekende fout opgetreden.');
        setState('error');
      }
    });
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleDownload}
        disabled={isLoading}
        className={className ?? 'inline-flex items-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-70'}
      >
        {isLoading ? 'PDF genereren...' : children ?? 'PDF downloaden'}
      </button>
      {state === 'error' && error ? (
        <p className="text-xs text-rose-400">{error}</p>
      ) : null}
      {state === 'success' ? (
        <p className="text-xs text-emerald-400">PDF geopend in een nieuw tabblad.</p>
      ) : null}
    </div>
  );
}

