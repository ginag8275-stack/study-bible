'use client';

import { useEffect, useState, useCallback } from 'react';
import { WifiOff, X } from 'lucide-react';

/**
 * OfflineBanner — shows a gold dismissible bar when the app is offline.
 * Uses navigator.onLine and online/offline events.
 */
export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const handleOnline = useCallback(() => setIsOffline(false), []);
  const handleOffline = useCallback(() => {
    setIsOffline(true);
    setDismissed(false);
  }, []);

  useEffect(() => {
    // Set initial state from navigator.onLine
    setIsOffline(!navigator.onLine);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  if (!isOffline || dismissed) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="polite"
      className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-medium"
      style={{
        backgroundColor: 'var(--color-secondary)',
        color: 'var(--color-primary)',
      }}
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>You are offline — reading from saved data</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="ml-2 flex h-6 w-6 items-center justify-center rounded-full opacity-70 hover:opacity-100 focus:opacity-100 focus:outline-2 focus:outline-offset-1"
        style={{ outlineColor: 'var(--color-primary)' }}
        aria-label="Dismiss offline notice"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
