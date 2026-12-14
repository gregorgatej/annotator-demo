import { useEffect, useState } from 'react';
import { MSG } from './i18n/keys.js';
import { t } from './i18n/index.js';

type ServerStatus =
  | { state: 'loading' }
  | { state: 'online'; apiVersion: string; build: string }
  | { state: 'offline' };

function statusText(status: ServerStatus): string {
  switch (status.state) {
    case 'loading':
      return t(MSG.statusLoading);
    case 'online':
      return t(MSG.statusOnline, { apiVersion: status.apiVersion, build: status.build });
    case 'offline':
      return t(MSG.statusOffline);
  }
}

export default function App() {
  const [status, setStatus] = useState<ServerStatus>({ state: 'loading' });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/v1/version')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`unexpected response ${res.status}`);
        }
        return res.json() as Promise<{ apiVersion: string; build: string }>;
      })
      .then((version) => {
        if (!cancelled) {
          setStatus({ state: 'online', apiVersion: version.apiVersion, build: version.build });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus({ state: 'offline' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="shell">
      <h1>{t(MSG.appTitle)}</h1>
      <p className="tagline">{t(MSG.appTagline)}</p>
      <p className="server-status">
        <span className="server-label">{t(MSG.appStatusHeading)}: </span>
        {statusText(status)}
      </p>
    </main>
  );
}
