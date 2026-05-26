import { create } from 'zustand';
import api from '../lib/api';

const useIntegrationStore = create((set) => ({
  integrations: [],
  loading: false,
  error: null,

  listIntegrations: async () => {
    set({ loading: true, error: null });
    const { data } = await api.get('/integrations');
    set({ integrations: data.integrations, loading: false });
    return data.integrations;
  },

  connectDemo: async (provider) => {
    set({ loading: true, error: null });
    const { data } = await api.post('/integrations', {
      provider,
      status: 'connected',
      accessToken: `demo-${provider}-access-token`,
      refreshToken: `demo-${provider}-refresh-token`
    });
    set((state) => ({
      integrations: state.integrations.map((item) => (item.provider === provider ? data.integration : item)),
      loading: false
    }));
    return data.integration;
  }
}));

export default useIntegrationStore;
