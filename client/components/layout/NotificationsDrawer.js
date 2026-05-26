export default function NotificationsDrawer({ open, notifications, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-30 w-full max-w-sm border-l border-line bg-panel p-4 shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Notifications</h2>
        <button onClick={onClose} className="rounded-md border border-line px-3 py-1 text-sm hover:bg-ink">
          Close
        </button>
      </div>
      <div className="mt-4 space-y-3">
        {notifications.map((notification) => (
          <article key={notification.id} className="rounded-md border border-line bg-ink p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">{notification.title}</h3>
              <span className="text-xs text-slate-500">{notification.type}</span>
            </div>
            <p className="mt-2 text-sm text-slate-400">{notification.message}</p>
          </article>
        ))}
        {!notifications.length ? <p className="text-sm text-slate-500">No notifications yet.</p> : null}
      </div>
    </div>
  );
}
