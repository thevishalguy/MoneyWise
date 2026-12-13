import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { AuthPage } from './components/AuthPage';
import { AppShell } from './components/AppShell';

export default function App(): JSX.Element {
  const auth = useAuth();
  const [switching, setSwitching] = useState(false);

  // Avoid a flash before localStorage hydration completes.
  if (!auth.ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface text-light-on-surface-variant">
        <span className="font-body text-body-md">Loading MoneyWise…</span>
      </div>
    );
  }

  const user = auth.currentUser;

  // The tracker is the landing screen — no sign-in gate. The auth screen only
  // appears when the user explicitly opens the profile switcher (or, as a
  // fallback, if no profile is active yet).
  if (switching || !user) {
    return (
      <AuthPage
        auth={auth}
        onDone={() => setSwitching(false)}
        onCancel={user ? () => setSwitching(false) : undefined}
      />
    );
  }

  // Remount per user so all per-user finance state resets cleanly on switch.
  return (
    <AppShell key={user.id} user={user} onSwitchProfile={() => setSwitching(true)} />
  );
}
