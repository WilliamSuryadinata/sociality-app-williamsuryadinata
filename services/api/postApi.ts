import { api } from '@/lib/axios';

export const postApi = {
  // Explore -> semua post publik
  getPublicPosts: async () => {
    try {
      const response = await api.get('/api/posts');

      // KITA TAMBAHKAN INI: Untuk melihat wujud asli data API di Console Browser
      console.log('Wujud Asli Data API:', response.data);

      // Kita coba antisipasi jika datanya dibungkus di dalam properti 'data' atau 'posts'
      if (response.data && response.data.data) {
        return response.data.data;
      } else if (response.data && response.data.posts) {
        return response.data.posts;
      }

      return response.data;
    } catch (error) {
      console.error('Gagal mengambil data posts:', error);
      throw error;
    }
  },

  // Feed -> hanya post dari akun yang di-follow (private, wajib login,
  // token otomatis ke-attach lewat interceptor di lib/axios.ts)
  getFeed: async () => {
    try {
      const response = await api.get('/api/feed');

      console.log('Wujud Asli Data API (feed):', response.data);

      if (response.data && response.data.data) {
        return response.data.data;
      } else if (response.data && response.data.posts) {
        return response.data.posts;
      }

      return response.data;
    } catch (error) {
      console.error('Gagal mengambil data feed:', error);
      throw error;
    }
  },
};
