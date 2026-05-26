import { create } from 'zustand';
import api from '../lib/api';

const useNotificationStore = create((set) => ({
  notifications: [],
  loading: false,

  listNotifications: async () => {
    set({ loading: true });
    const { data } = await api.get('/notifications');
    set({ notifications: data.notifications, loading: false });
    return data.notifications;
  }
}));

export default useNotificationStore;
