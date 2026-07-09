import axios from 'axios';

const BASE_URL = 'https://be-social-media-api-production.up.railway.app';

// Membuat instance axios dengan base URL
export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor Request: Otomatis menyisipkan Bearer Token jika user sudah login
api.interceptors.request.use(
  (config) => {
    // Mengambil token dari localStorage (aman untuk client-side)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor Response: Bisa digunakan untuk handle error global (misal: token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Jika token tidak valid / expired, paksa user logout
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // window.location.href = '/login'; // Bisa di-uncomment nanti jika flow sudah siap
      }
    }
    return Promise.reject(error);
  }
);
