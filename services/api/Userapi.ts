import { api } from '@/lib/axios';

export const userApi = {
  // Cari user berdasarkan nama/username
  searchUsers: async (query: string) => {
    const response = await api.get('/api/users/search', {
      params: { q: query },
    });
    const payload = response.data?.data ?? response.data;
    if (payload?.users && Array.isArray(payload.users)) return payload.users;
    if (Array.isArray(payload)) return payload;
    return [];
  },

  // Profil publik user lain
  getUserProfile: async (username: string) => {
    const response = await api.get(`/api/users/${username}`);
    return response.data;
  },

  // Post yang dibuat user tsb (public)
  getUserPosts: async (username: string) => {
    const response = await api.get(`/api/users/${username}/posts`);
    const payload = response.data?.data ?? response.data;
    if (payload?.posts && Array.isArray(payload.posts)) return payload.posts;
    if (Array.isArray(payload)) return payload;
    return [];
  },

  // Post yang di-like user tsb (public)
  getUserLikes: async (username: string) => {
    const response = await api.get(`/api/users/${username}/likes`);
    const payload = response.data?.data ?? response.data;
    if (payload?.posts && Array.isArray(payload.posts)) return payload.posts;
    if (Array.isArray(payload)) return payload;
    return [];
  },

  followUser: async (username: string) => {
    const response = await api.post(`/api/follow/${username}`);
    return response.data;
  },

  unfollowUser: async (username: string) => {
    const response = await api.delete(`/api/follow/${username}`);
    return response.data;
  },
};
