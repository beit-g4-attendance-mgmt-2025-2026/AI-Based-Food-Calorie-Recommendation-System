'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function TimezoneCookieSync() {
  const router = useRouter();

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timeZone) return;

    const current = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith('tz='))
      ?.slice(3);

    if (current === timeZone) return;

    document.cookie = `tz=${timeZone}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  }, [router]);

  return null;
}
