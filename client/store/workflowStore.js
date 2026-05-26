import { create } from 'zustand';
import api from '../lib/api';

const useWorkflowStore = create((set, get) => ({
  workflows: [],
  currentWorkflow: null,
  dashboard: null,
  loading: false,
  error: null,

  loadDashboard: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/workflows/dashboard');
      set({ dashboard: data, loading: false });
      return data;
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Unable to load dashboard.';
      set({ error: message, loading: false });
      return null;
    }
  },

  listWorkflows: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/workflows');
      set({ workflows: data.workflows, loading: false });
      return data.workflows;
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Unable to load workflows.';
      set({ error: message, loading: false });
      return [];
    }
  },

  createWorkflow: async (payload) => {
    set({ loading: true, error: null });
    const { data } = await api.post('/workflows', payload);
    set({ workflows: [data.workflow, ...get().workflows], currentWorkflow: data.workflow, loading: false });
    return data.workflow;
  },

  loadWorkflow: async (id) => {
    set({ loading: true, error: null });
    const { data } = await api.get(`/workflows/${id}`);
    set({ currentWorkflow: data.workflow, loading: false });
    return data.workflow;
  },

  saveWorkflow: async (id, payload) => {
    set({ loading: true, error: null });
    const { data } = await api.put(`/workflows/${id}`, payload);
    set({
      currentWorkflow: data.workflow,
      workflows: get().workflows.map((workflow) => (workflow.id === id ? data.workflow : workflow)),
      loading: false
    });
    return data.workflow;
  },

  executeWorkflow: async (id, input = {}) => {
    set({ loading: true, error: null });
    const { data } = await api.post(`/workflows/${id}/execute`, { input });
    set({ loading: false });
    return data.execution;
  },

  generateWorkflow: async (prompt) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/workflows/generate', { prompt });
      set({ currentWorkflow: data.workflow, loading: false });
      return data;
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Unable to generate workflow.';
      set({ error: message, loading: false });
      throw new Error(message);
    }
  }
}));

export default useWorkflowStore;
