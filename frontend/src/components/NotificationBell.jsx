import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/apiClient";
import { BellIcon } from "./Icons";

const formatTime = (value) => new Date(value).toLocaleString(undefined, {
  month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
});

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await apiFetch("/api/notifications");
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Keep the rest of the navigation available if notifications are offline.
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const intervalId = window.setInterval(loadNotifications, 15000);
    const onFocus = () => loadNotifications();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadNotifications]);

  const markRead = async () => {
    if (!unreadCount) return;
    try {
      await apiFetch("/api/notifications/read", { method: "PATCH" });
      setUnreadCount(0);
      setNotifications((current) => current.map((notification) => ({
        ...notification,
        readAt: notification.readAt || new Date().toISOString(),
      })));
    } catch {
      // The next polling cycle will reconcile the unread count.
    }
  };

  return (
    <div className="notification-wrap">
      <button
        type="button"
        className={`notification-trigger ${open ? "is-open" : ""}`}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <BellIcon size={20} />
        {unreadCount > 0 && <span className="notification-count">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && (
        <div className="notification-popover">
          <div className="notification-popover-header">
            <strong>Notifications</strong>
            {unreadCount > 0 && <button type="button" onClick={markRead}>Mark all read</button>}
          </div>
          {notifications.length === 0 ? (
            <div className="notification-empty">You’re all caught up.</div>
          ) : (
            <div className="notification-list">
              {notifications.slice(0, 8).map((notification) => (
                <Link
                  to="/my-activity"
                  key={notification._id}
                  className={`notification-entry ${notification.readAt ? "" : "unread"}`}
                  onClick={() => { markRead(); setOpen(false); }}
                >
                  <span className="notification-entry-icon"><BellIcon size={16} /></span>
                  <span className="notification-entry-copy"><strong>{notification.message}</strong><small>{formatTime(notification.createdAt)}</small></span>
                  {!notification.readAt && <span className="notification-unread-dot" />}
                </Link>
              ))}
            </div>
          )}
          <Link to="/my-activity" className="notification-footer" onClick={() => setOpen(false)}>Review claims <span>→</span></Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
