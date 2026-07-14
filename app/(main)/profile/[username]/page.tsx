'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Image as ImageIcon,
  Heart,
  Send,
  User as UserIcon,
  Loader2,
} from 'lucide-react';

import Navbar from '@/components/shared/Navbar';
import BottomNav from '@/components/shared/BottomNav';
import PostDetailModal from '@/components/features/PostDetailModal';
import AuthModal from '@/components/shared/AuthModal';

import { useCurrentUser } from '@/hooks/useCurrentUser';
import { userApi } from '@/services/api/Userapi';

interface PostItem {
  id?: string | number;
  imageUrl?: string;
  caption?: string;
}

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const username = params.username;

  // key={username} -> tiap kali pindah ke profil orang lain, komponen di
  // bawah ini di-mount ULANG dari nol. Ini yang bikin semua state lokal
  // (activeTab, followOverride, dll) otomatis ke-reset tanpa perlu effect
  // buat "nyinkronin ulang" manual.
  return <PublicProfileContent key={username} username={username} />;
}

function PublicProfileContent({ username }: { username: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { isLoggedIn, userHandle: myHandle } = useCurrentUser();

  const [activeTab, setActiveTab] = useState<'gallery' | 'liked'>('gallery');
  const [avatarError, setAvatarError] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);

  // Optimistic override: null = ikut apa kata server, true/false = user
  // baru aja klik dan kita nge-tampilin hasilnya duluan sebelum server kejawab.
  const [followOverride, setFollowOverride] = useState<boolean | null>(null);

  const { data: profileData, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['user', username],
    queryFn: () => userApi.getUserProfile(username),
    enabled: !!username,
  });

  const profile = profileData?.data?.profile ?? profileData?.data ?? {};
  const counts = profileData?.data?.counts ?? {};

  // isFollowing dihitung langsung tiap render - bukan state terpisah yang
  // perlu "disinkronkan" lewat effect.
  const isFollowing = followOverride ?? Boolean(profileData?.data?.isFollowing);
  const isMe =
    Boolean(profileData?.data?.isMe) || (!!myHandle && myHandle === username);

  // Kalau ternyata ini profil sendiri, redirect ke /profile (ada Edit/Bookmark di situ)
  React.useEffect(() => {
    if (isMe) {
      router.replace('/profile');
    }
  }, [isMe, router]);

  const { data: postsRaw, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['user', username, 'posts'],
    queryFn: () => userApi.getUserPosts(username),
    enabled: !!username && activeTab === 'gallery',
  });

  const { data: likesRaw, isLoading: isLoadingLikes } = useQuery({
    queryKey: ['user', username, 'likes'],
    queryFn: () => userApi.getUserLikes(username),
    enabled: !!username && activeTab === 'liked',
  });

  const posts: PostItem[] = Array.isArray(postsRaw) ? postsRaw : [];
  const likedPosts: PostItem[] = Array.isArray(likesRaw) ? likesRaw : [];

  const handleToggleFollow = async () => {
    if (!isLoggedIn) {
      setIsAuthModalOpen(true);
      return;
    }
    const newFollowing = !isFollowing;
    setFollowOverride(newFollowing);

    try {
      if (newFollowing) await userApi.followUser(username);
      else await userApi.unfollowUser(username);

      // Follower count di profil INI berubah, dan Following count di
      // profil KITA SENDIRI juga berubah - refresh keduanya.
      await queryClient.invalidateQueries({ queryKey: ['user', username] });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      setFollowOverride(null); // data server udah update, gak perlu override lagi
    } catch {
      setFollowOverride(!newFollowing);
      alert('Failed to update follow status.');
    }
  };

  const activeList = activeTab === 'gallery' ? posts : likedPosts;
  const isLoadingActiveList =
    activeTab === 'gallery' ? isLoadingPosts : isLoadingLikes;

  if (isLoadingProfile || isMe) {
    return (
      <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col'>
        <Navbar />
        <div className='flex-1 flex items-center justify-center'>
          <Loader2 className='w-8 h-8 animate-spin text-[#7F51F9]' />
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col pb-28 relative'>
      <Navbar />

      <main className='flex-1 w-full max-w-4xl mx-auto pt-6 md:pt-10'>
        <div className='px-4 flex items-center gap-3 mb-4 md:hidden'>
          <button
            onClick={() => router.back()}
            className='p-2 -ml-2 hover:bg-zinc-900 rounded-full transition-colors'
          >
            <ArrowLeft className='w-5 h-5' />
          </button>
          <h1 className='text-lg font-bold'>{profile.name}</h1>
        </div>

        {/* === HEADER PROFILE === */}
        <div className='px-4 flex flex-col md:flex-row md:items-start justify-between gap-5 md:gap-8'>
          <div className='flex items-center md:items-start gap-4 md:gap-8 w-full'>
            <div className='w-20 h-20 md:w-32 md:h-32 rounded-full bg-zinc-800 border-2 border-[#27272A] flex items-center justify-center overflow-hidden shrink-0'>
              {profile.avatarUrl && !avatarError ? (
                <img
                  src={profile.avatarUrl}
                  alt='Profile'
                  className='w-full h-full object-cover'
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <UserIcon className='w-10 h-10 md:w-12 md:h-12 text-zinc-500' />
              )}
            </div>

            <div className='flex flex-col flex-1 justify-center md:pt-2'>
              <h1 className='hidden md:block text-xl md:text-2xl font-bold leading-tight'>
                {profile.name}
              </h1>
              <span className='text-sm text-zinc-400 mt-0.5'>
                @{profile.username}
              </span>

              {profile.bio && (
                <p className='hidden md:block text-sm text-zinc-300 mt-4 max-w-lg whitespace-pre-wrap leading-relaxed'>
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {profile.bio && (
            <p className='md:hidden text-sm text-zinc-300 px-1 whitespace-pre-wrap'>
              {profile.bio}
            </p>
          )}

          <div className='flex items-center gap-2 w-full md:w-auto mt-2 md:mt-2 shrink-0'>
            <button
              onClick={handleToggleFollow}
              className={`flex-1 md:flex-none text-center px-8 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isFollowing
                  ? 'border border-zinc-700 hover:bg-zinc-900'
                  : 'bg-[#6936F2] hover:bg-[#5225cb]'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            <button className='w-10 h-10 md:w-9 md:h-9 shrink-0 rounded-xl md:rounded-full bg-[#161619] border border-zinc-800 flex items-center justify-center hover:bg-zinc-800 transition-colors'>
              <Send className='w-4 h-4' />
            </button>
          </div>
        </div>

        {/* === STATISTIK KOTAK === */}
        <div className='mt-8 md:mt-12 mb-6 py-4 px-4'>
          <div className='grid grid-cols-4 divide-x divide-[#27272A] text-center'>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>{counts.post ?? 0}</span>
              <span className='text-xs text-zinc-500'>Post</span>
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>{counts.followers ?? 0}</span>
              <span className='text-xs text-zinc-500'>Followers</span>
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>{counts.following ?? 0}</span>
              <span className='text-xs text-zinc-500'>Following</span>
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>{counts.likes ?? 0}</span>
              <span className='text-xs text-zinc-500'>Likes</span>
            </div>
          </div>
        </div>

        {/* === TABS GALLERY/LIKED === */}
        <div className='flex w-full border-b border-[#27272A]'>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors border-b-2 ${activeTab === 'gallery' ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
          >
            <ImageIcon className='w-4 h-4' /> Gallery
          </button>
          <button
            onClick={() => setActiveTab('liked')}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors border-b-2 ${activeTab === 'liked' ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
          >
            <Heart className='w-4 h-4' /> Liked
          </button>
        </div>

        {/* === KONTEN === */}
        <div className='mt-2 flex flex-col items-center justify-center w-full'>
          {isLoadingActiveList ? (
            <div className='w-8 h-8 border-4 border-[#6936F2] border-t-transparent rounded-full animate-spin mt-10'></div>
          ) : activeList.length > 0 ? (
            <div className='grid grid-cols-3 gap-0.5 md:gap-2 w-full'>
              {activeList.map((post: PostItem) => (
                <div
                  key={post.id}
                  onClick={() => setSelectedPost(post)}
                  className='aspect-square bg-zinc-900 w-full overflow-hidden relative group cursor-pointer'
                >
                  <img
                    src={post.imageUrl}
                    alt='Post'
                    className='w-full h-full object-cover transition-transform duration-300 group-hover:scale-105'
                  />
                  <div className='absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center'></div>
                </div>
              ))}
            </div>
          ) : (
            <div className='text-center mt-10 px-4'>
              <h3 className='text-lg font-bold mb-2'>
                {activeTab === 'gallery' ? 'No posts yet' : 'No liked posts'}
              </h3>
              <p className='text-sm text-zinc-500'>
                {activeTab === 'gallery'
                  ? `${profile.name || 'This user'} hasn't posted anything.`
                  : `${profile.name || 'This user'} hasn't liked anything yet.`}
              </p>
            </div>
          )}
        </div>
      </main>

      <BottomNav onTriggerAuthModal={() => setIsAuthModalOpen(true)} />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {selectedPost && (
        <PostDetailModal
          isOpen={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          post={selectedPost as never}
          onTriggerAuthModal={() => setIsAuthModalOpen(true)}
        />
      )}
    </div>
  );
}
