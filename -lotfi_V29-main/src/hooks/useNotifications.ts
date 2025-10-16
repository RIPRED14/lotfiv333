
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/services/apiClient';
import { Notification, SupabaseNotification } from '@/types/notifications';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const data = await apiClient.getNotifications();
        
        if (data) {
          const mappedNotifications: Notification[] = data.map(notification => ({
            id: notification.id,
            sampleId: notification.sample_id || undefined,
            sampleNumber: notification.sample_number,
            message: notification.message,
            type: notification.type as 'info' | 'warning' | 'urgent',
            createdAt: notification.created_at,
            read: notification.read
          }));
          
          setNotifications(mappedNotifications);
        }
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    };

    loadNotifications();

    // Note: Real-time subscriptions would need to be implemented with WebSockets or polling
    // For now, we'll use polling every 30 seconds
    const interval = setInterval(loadNotifications, 30000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const markAsRead = async (notificationId: string) => {
    try {
      await apiClient.updateNotification(notificationId, { read: true });

      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true } 
            : notification
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      // Update all unread notifications
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
      await Promise.all(unreadIds.map(id => apiClient.updateNotification(id, { read: true })));

      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      );
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  return {
    notifications,
    unreadCount: notifications.filter(n => !n.read).length,
    markAsRead,
    markAllAsRead
  };
};
