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

  updateProfile: async (data: {
    name?: string;
    username?: string;
    email?: string;
    phone?: string;
    bio?: string;
  }) => {
    // 1. Ambil token dari localStorage
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    // 2. Kirim request beserta header Authorization
    const response = await api.patch('/api/me', data, {
      headers: {
        Authorization: `Bearer ${token}`, // Menyematkan token ke dalam request
      },
    });

    return response.data;
  },
};
