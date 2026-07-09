export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  profilePicUrl?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

// User object yang dikembalikan khusus oleh /api/auth/login & /api/auth/register
// (bentuknya lebih sederhana dibanding User di /api/me)
export interface AuthUser {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}
