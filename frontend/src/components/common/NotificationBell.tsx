import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { notificationApi } from '../../api';
import { useToast } from '../../hooks';
import type { Notification } from '../../types';

export const NotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const { error: showError } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const result = await notificationApi.getNotifications();
      setNotifications(result.notifications);
      setUnreadCount(result.unread_count);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not load notifications.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // The request updates state after the effect has returned.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadNotifications();
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        void loadNotifications();
      }
    };
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadNotifications();
      }
    }, 5_000);
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [loadNotifications]);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, read_at: notification.read_at || readAt })),
      );
      setUnreadCount(0);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not mark notifications as read.');
    }
  };

  const handleOpenNotification = async (notification: Notification) => {
    if (notification.read_at === null) {
      try {
        const updated = await notificationApi.markAsRead(notification.notification_id);
        setNotifications((current) =>
          current.map((item) =>
            item.notification_id === updated.notification_id ? updated : item,
          ),
        );
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (error) {
        showError(error instanceof Error ? error.message : 'Could not update notification.');
      }
    }
    setIsOpen(false);
    navigate(`/tickets/${notification.ticket_id}`);
  };

  return (
    <div ref={containerRef} className="relative z-40">
      <button
        type="button"
        className="w-10 h-10 rounded-full border border-slate-200/90 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors relative"
        title="Notifications"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        onClick={() => {
          const opening = !isOpen;
          setIsOpen(opening);
          if (opening) void loadNotifications();
        }}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          aria-label="Notifications inbox"
          className="absolute right-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
              <p className="text-xs text-slate-500">{unreadCount} unread</p>
            </div>
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">Loading notifications...</p>
            ) : errorMessage ? (
              <div className="px-4 py-5 text-center">
                <p role="alert" className="text-sm text-rose-600">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    void loadNotifications();
                  }}
                  className="mt-2 text-xs font-semibold text-slate-700 underline"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">You are all caught up.</p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.notification_id}
                  type="button"
                  onClick={() => void handleOpenNotification(notification)}
                  className={`block w-full border-b border-slate-100 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                    notification.read_at === null ? 'bg-slate-50/80' : 'bg-white'
                  }`}
                >
                  <span className="flex items-start gap-2">
                    {notification.read_at === null && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-slate-900">{notification.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                        {notification.message}
                      </span>
                      <span className="mt-1.5 block text-[10px] text-slate-400">
                        {new Date(notification.created_at).toLocaleString()}
                      </span>
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};
