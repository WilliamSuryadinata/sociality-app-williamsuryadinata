'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { authApi } from '@/services/api/authApi';

interface MeStats {
  posts?: number;
  followers?: number;
  following?: number;
  likes?: number;
}
export function useCurrentUser() {
  const { isLoggedIn, avatarUrl: localAvatarUrl } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => authApi.getMe(),
    enabled: isLoggedIn,
    staleTime: 30_000,
  });

  const profile = data?.data?.profile;
  const stats: MeStats = data?.data?.stats || {};

  return {
    isLoggedIn,
    isLoading: isLoggedIn && isLoading,
    userName: profile?.name || '',
    userHandle: profile?.username || '',
    bio: profile?.bio || '',
    // avatarUrl API biasanya masih null (belum ada fitur upload beneran),
    // makanya fallback ke localStorage.
    avatarUrl: profile?.avatarUrl || localAvatarUrl || '',
    stats,
  };
}
