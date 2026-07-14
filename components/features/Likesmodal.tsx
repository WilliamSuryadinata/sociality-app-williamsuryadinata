'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, User as UserIcon } from 'lucide-react';
import { postApi } from '@/services/api/postApi';
import { userApi } from '@/services/api/Userapi';
import { useCurrentUser } from '@/hooks/useCurrentUser';

interface LikeUser {
  id?: number | string;
  username?: string;
  name?: string;
  avatarUrl?: string | null;
  isFollowedByMe?: boolean;
  isMe?: boolean;
}

interface LikesModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  onTriggerAuthModal?: () => void;
}

function LikeUserAvatar({ src, alt }: { src?: string | null; alt: string }) {
  const [error, setError] = useState(false);
  return (
    <div className='w-11 h-11 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0'>
      {src && !error ? (
        <img
          src={src}
          alt={alt}
          onError={() => setError(true)}
          className='w-full h-full object-cover'
        />
      ) : (
        <UserIcon className='w-5 h-5 text-zinc-400' />
      )}
    </div>
  );
}

export default function LikesModal({
  isOpen,
  onClose,
  postId,
  onTriggerAuthModal,
}: LikesModalProps) {
  const { isLoggedIn, userHandle: myHandle } = useCurrentUser();
  const queryClient = useQueryClient();

  // Optimistic override per-username, biar tiap baris independen
  const [followOverrides, setFollowOverrides] = useState<
    Record<string, boolean>
  >({});

  const { data, isLoading } = useQuery({
    queryKey: ['post', postId, 'likes'],
    queryFn: () => postApi.getPostLikes(postId),
    enabled: isOpen && !!postId,
  });

  const users: LikeUser[] = Array.isArray(data) ? data : [];

  const handleToggleFollow = async (user: LikeUser) => {
    if (!isLoggedIn) {
      onTriggerAuthModal?.();
      return;
    }
    const username = user.username;
    if (!username) return;

    const current = followOverrides[username] ?? Boolean(user.isFollowedByMe);
    const next = !current;
    setFollowOverrides((prev) => ({ ...prev, [username]: next }));

    try {
      if (next) await userApi.followUser(username);
      else await userApi.unfollowUser(username);

      queryClient.invalidateQueries({ queryKey: ['user', username] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
    } catch (error) {
      setFollowOverrides((prev) => ({ ...prev, [username]: current }));
      alert('Failed to update follow status.');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className='fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in'
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className='w-full sm:max-w-md bg-[#0B0B0C] sm:bg-[#121214] sm:border sm:border-[#27272A] rounded-t-3xl sm:rounded-2xl max-h-[75vh] sm:max-h-[70vh] flex flex-col overflow-hidden shadow-2xl'
      >
        <div className='px-5 pt-5 pb-3 shrink-0'>
          <h3 className='text-lg font-bold text-white'>Likes</h3>
        </div>

        <div className='flex-1 overflow-y-auto px-2 pb-4'>
          {isLoading ? (
            <div className='py-10 text-center text-sm text-zinc-500'>
              Loading...
            </div>
          ) : users.length === 0 ? (
            <div className='py-10 text-center text-sm text-zinc-500'>
              No likes yet.
            </div>
          ) : (
            users.map((user) => {
              const isFollowing =
                followOverrides[user.username ?? ''] ??
                Boolean(user.isFollowedByMe);
              const isMe = user.isMe ?? user.username === myHandle;

              return (
                <div
                  key={user.id ?? user.username}
                  className='flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-zinc-900/50 transition-colors'
                >
                  <Link
                    href={`/profile/${user.username}`}
                    onClick={onClose}
                    className='flex items-center gap-3 min-w-0'
                  >
                    <LikeUserAvatar
                      src={user.avatarUrl}
                      alt={user.username || 'User'}
                    />
                    <div className='flex flex-col min-w-0'>
                      <span className='text-sm font-bold text-white truncate'>
                        {user.name}
                      </span>
                      <span className='text-sm text-zinc-500 truncate'>
                        {user.username}
                      </span>
                    </div>
                  </Link>

                  {!isMe && (
                    <button
                      onClick={() => handleToggleFollow(user)}
                      className={`shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                        isFollowing
                          ? 'border border-zinc-700 text-white hover:bg-zinc-900'
                          : 'bg-[#6936F2] hover:bg-[#5225cb] text-white'
                      }`}
                    >
                      {isFollowing && <CheckCircle2 className='w-4 h-4' />}
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
