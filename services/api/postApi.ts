import { api } from '@/lib/axios';

export const postApi = {
  // Explore -> semua post publik
  getPublicPosts: async () => {
    try {
      const response = await api.get('/api/posts');
      const payload = response.data?.data ?? response.data;

      if (payload?.posts && Array.isArray(payload.posts)) {
        return payload.posts;
      }
      if (Array.isArray(payload)) {
        return payload;
      }
      return [];
    } catch (error) {
      console.error('Gagal mengambil data posts:', error);
      throw error;
    }
  },

  // Feed -> hanya post dari akun yang di-follow (private, wajib login)
  getFeed: async () => {
    try {
      const response = await api.get('/api/feed');
      const payload = response.data?.data ?? response.data;

      if (payload?.posts && Array.isArray(payload.posts)) {
        return payload.posts;
      }
      if (Array.isArray(payload)) {
        return payload;
      }
      return [];
    } catch (error) {
      console.error('Gagal mengambil data feed:', error);
      throw error;
    }
  },

  // Ambil 1 post detail terbaru dari server (bukan dari cache list) -
  // supaya angka like/comment/save-nya akurat pas modal dibuka
  getPostDetail: async (postId: string) => {
    const response = await api.get(`/api/posts/${postId}`);
    if (response.data && response.data.data) return response.data.data;
    return response.data;
  },

  createPost: async (formData: FormData) => {
    const token =
      typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const response = await api.post('/api/posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Hapus post milik sendiri
  deletePost: async (postId: string) => {
    const response = await api.delete(`/api/posts/${postId}`);
    return response.data;
  },

  // === Comments ===
  getPostComments: async (postId: string) => {
    const response = await api.get(`/api/posts/${postId}/comments`);
    const payload = response.data?.data ?? response.data;

    if (payload?.comments && Array.isArray(payload.comments)) {
      return payload.comments;
    }
    if (Array.isArray(payload)) {
      return payload;
    }
    return [];
  },

  addComment: async (postId: string, text: string) => {
    const response = await api.post(`/api/posts/${postId}/comments`, { text });
    return response.data;
  },

  deleteComment: async (commentId: string) => {
    const response = await api.delete(`/api/comments/${commentId}`);
    return response.data;
  },

  // === Likes ===
  // Like/Unlike sama-sama ke URL /like, bedanya cuma method (POST vs DELETE)
  likePost: async (postId: string) => {
    const response = await api.post(`/api/posts/${postId}/like`);
    return response.data;
  },
  unlikePost: async (postId: string) => {
    const response = await api.delete(`/api/posts/${postId}/like`);
    return response.data;
  },

  // Daftar user yang nge-like sebuah post
  getPostLikes: async (postId: string) => {
    const response = await api.get(`/api/posts/${postId}/likes`);
    const payload = response.data?.data ?? response.data;

    if (payload?.users && Array.isArray(payload.users)) return payload.users;
    if (payload?.likes && Array.isArray(payload.likes)) return payload.likes;
    if (Array.isArray(payload)) return payload;
    return [];
  },

  // === Saves / Bookmark ===
  // Save/Unsave sama-sama ke URL /save, bedanya cuma method (POST vs DELETE)
  bookmarkPost: async (postId: string) => {
    const response = await api.post(`/api/posts/${postId}/save`);
    return response.data;
  },
  unbookmarkPost: async (postId: string) => {
    const response = await api.delete(`/api/posts/${postId}/save`);
    return response.data;
  },

  // Daftar post yang di-bookmark user yang sedang login
  getSavedPosts: async () => {
    const response = await api.get('/api/me/saved');
    if (response.data && response.data.data) return response.data.data;
    if (response.data && response.data.posts) return response.data.posts;
    return response.data;
  },
};
