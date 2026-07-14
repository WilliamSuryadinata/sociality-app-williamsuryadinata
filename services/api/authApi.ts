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

  // Update profil - multipart/form-data karena mendukung upload avatar
  // (field 'avatar' = file binary, sesuai schema Swagger PATCH /api/me)
  updateProfile: async (formData: FormData) => {
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    const response = await api.patch('/api/me', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  },
};
