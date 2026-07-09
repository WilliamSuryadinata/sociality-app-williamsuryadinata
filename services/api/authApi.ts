import { api } from '@/lib/axios';
import { LoginPayload, RegisterPayload } from '@/types/api';
import { AuthResponse } from '@/types/models';

export const authApi = {
  // Fungsi untuk Register
  register: async (data: RegisterPayload): Promise<AuthResponse> => {
    const response = await api.post('/api/auth/register', data);
    return response.data;
  },

  // Fungsi untuk Login
  login: async (data: LoginPayload): Promise<AuthResponse> => {
    const response = await api.post('/api/auth/login', data);
    return response.data;
  },

  // Fungsi untuk mendapatkan data user yang sedang login (me)
  getMe: async () => {
    const response = await api.get('/api/me');
    return response.data;
  },
};
