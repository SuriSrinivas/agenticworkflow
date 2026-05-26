import { create } from 'zustand';
import api from '../lib/api';

const useExecutionStore = create((set) => ({
  executions: [],
  logs: [],
  loading: false,
  error: null,

  listExecutions: async () => {
    set({ loading: true, error: null });
    const { data } = await api.get('/executions');
    set({ executions: data.executions, loading: false });
    return data.executions;
  },

  loadTimeline: async (id) => {
    set({ loading: true, error: null });
    const { data } = await api.get(`/executions/${id}/timeline`);
    set({ logs: data.logs, loading: false });
    return data.logs;
  },

  addLog: (log) => set((state) => ({ logs: [...state.logs, log] }))
}));

export default useExecutionStore;
