import AppShell from '../components/layout/AppShell';
import ProtectedRoute from '../components/auth/ProtectedRoute';

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <AppShell>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-2 text-slate-400">Profile and security controls are ready to expand.</p>
      </AppShell>
    </ProtectedRoute>
  );
}
