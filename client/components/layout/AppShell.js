import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Bell, Bot, LayoutDashboard, LogOut, Plug, Settings, Workflow } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useNotificationStore from '../../store/notificationStore';
import NotificationsDrawer from './NotificationsDrawer';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/workflows/builder', label: 'Builder', icon: Workflow },
  { href: '/executions', label: 'Executions', icon: Bot },
  { href: '/integrations', label: 'Integrations', icon: Plug },
  { href: '/settings', label: 'Settings', icon: Settings }
];

export default function AppShell({ children }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { notifications, listNotifications } = useNotificationStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    listNotifications();
  }, [listNotifications]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-ink text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-panel px-4 py-5 md:block">
        <Link href="/dashboard" className="flex items-center gap-2 text-lg font-bold">
          <Bot size={22} className="text-accent" />
          Agentflow_AI
        </Link>
        <nav className="mt-8 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
                  active ? 'bg-accent text-ink' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="min-h-screen md:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur md:px-6">
          <div>
            <p className="text-sm text-slate-400">Operator Console</p>
            <p className="font-semibold">{user?.name || 'Agentflow Operator'}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setDrawerOpen(true)} className="rounded-md border border-line p-2 text-slate-300 hover:bg-panel" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <button onClick={handleLogout} className="rounded-md border border-line p-2 text-slate-300 hover:bg-panel" aria-label="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <div className="p-4 md:p-6">{children}</div>
      </main>
      <NotificationsDrawer open={drawerOpen} notifications={notifications} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
