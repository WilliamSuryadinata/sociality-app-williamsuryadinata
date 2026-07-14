'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Image as ImageIcon,
  Bookmark,
  Send,
  User as UserIcon,
  X,
  CheckCircle2,
} from 'lucide-react';

import Navbar from '@/components/shared/Navbar';
import BottomNav from '@/components/shared/BottomNav';
import PostDetailModal from '@/components/features/PostDetailModal';

import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { postApi } from '@/services/api/postApi';
import { authApi } from '@/services/api/authApi';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================
interface PostAuthor {
  username?: string;
  name?: string;
  avatarUrl?: string | null;
}

interface PostItem {
  id?: string | number;
  _id?: string;
  author?: PostAuthor;
  user?: PostAuthor;
  imageUrl?: string;
  image?: string;
  photo?: string;
  caption?: string;
  createdAt?: string;
}

interface MeProfile {
  id?: number;
  name?: string;
  username?: string;
  bio?: string;
  avatarUrl?: string | null;
}

interface MeStats {
  posts?: number;
  followers?: number;
  following?: number;
  likes?: number;
}
// ============================================================================

export default function ProfilePage() {
  const router = useRouter();
  const { isLoggedIn, avatarUrl: localAvatarUrl } = useAuth();

  const [avatarError, setAvatarError] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'gallery' | 'bookmark'>('gallery');

  // Toast "Success profile update" - dibaca dari query param ?updated=true
  // lewat lazy initializer (baca sekali pas mount), bukan setState di effect.
  const [showToast, setShowToast] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      window.location.search.includes('updated=true')
  );

  // State untuk mengontrol Modal Detail Post
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);

  // === Data profil ASLI dari server (profile + stats) - GET /api/me ===
  const { data: meData } = useQuery({
    queryKey: ['me'],
    queryFn: async () => await authApi.getMe(),
    enabled: isLoggedIn,
    refetchOnMount: 'always',
    staleTime: 0,
  });

  const profile: MeProfile = meData?.data?.profile || {};
  const stats: MeStats = meData?.data?.stats || {};

  const userName = profile.name || '';
  const userHandle = profile.username || '';
  const bio = profile.bio || '';

  // Foto profil belum sempat ke-upload ke backend (avatarUrl API masih null),
  // jadi sementara fallback ke localStorage kalau API belum punya.
  // Dibaca lewat useAuth (useSyncExternalStore) supaya gak mismatch server/client.
  const avatar = profile.avatarUrl || localAvatarUrl || '';

  // MENGAMBIL DATA POSTINGAN DARI API (buat tab Gallery)
  const { data: allPosts, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['posts', 'public'],
    queryFn: async () => await postApi.getPublicPosts(),
    refetchOnMount: 'always',
    staleTime: 0,
  });

  // MENGAMBIL DATA POST YANG DI-BOOKMARK (buat tab Bookmark)
  const { data: savedPostsRaw, isLoading: isLoadingSaved } = useQuery({
    queryKey: ['posts', 'saved'],
    queryFn: async () => await postApi.getSavedPosts(),
    enabled: activeTab === 'bookmark',
    refetchOnMount: 'always',
    staleTime: 0,
  });

  const postList: PostItem[] = Array.isArray(allPosts)
    ? allPosts
    : allPosts?.data || allPosts?.posts || [];

  const myPosts = postList.filter(
    (post: PostItem) =>
      post?.author?.username === userHandle ||
      post?.user?.username === userHandle
  );

  const savedPosts: PostItem[] = Array.isArray(savedPostsRaw)
    ? savedPostsRaw
    : savedPostsRaw?.data || savedPostsRaw?.posts || [];

  const handlePostDeleted = () => {
    window.location.reload();
  };

  const closeToast = () => {
    setShowToast(false);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/profile');
    }
  };

  const activeList = activeTab === 'gallery' ? myPosts : savedPosts;
  const isLoadingActiveList =
    activeTab === 'gallery' ? isLoadingPosts : isLoadingSaved;

  return (
    <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col pb-28 relative'>
      <Navbar />

      {showToast && (
        <div className='fixed top-20 right-4 z-50 animate-fade-in flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 px-4 py-3 rounded-xl shadow-lg backdrop-blur-md'>
          <CheckCircle2 className='w-5 h-5' />
          <span className='text-sm font-medium'>Success profile update</span>
          <button
            onClick={closeToast}
            className='ml-2 hover:bg-emerald-500/20 p-1 rounded-lg transition-colors'
          >
            <X className='w-4 h-4' />
          </button>
        </div>
      )}

      <main className='flex-1 w-full max-w-4xl mx-auto pt-6 md:pt-10'>
        {/* === HEADER PROFILE === */}
        <div className='px-4 flex flex-col md:flex-row md:items-start justify-between gap-5 md:gap-8'>
          <div className='flex items-center md:items-start gap-4 md:gap-8 w-full'>
            <div className='w-20 h-20 md:w-32 md:h-32 rounded-full bg-zinc-800 border-2 border-[#27272A] flex items-center justify-center overflow-hidden shrink-0'>
              {avatar && !avatarError ? (
                <img
                  src={avatar}
                  alt='Profile'
                  className='w-full h-full object-cover'
                  onError={() => setAvatarError(true)}
                />
              ) : (
                <UserIcon className='w-10 h-10 md:w-12 md:h-12 text-zinc-500' />
              )}
            </div>

            <div className='flex flex-col flex-1 justify-center md:pt-2'>
              <h1 className='text-xl md:text-2xl font-bold leading-tight'>
                {userName}
              </h1>
              <span className='text-sm text-zinc-400 mt-0.5'>
                @{userHandle}
              </span>

              {bio && (
                <p className='hidden md:block text-sm text-zinc-300 mt-4 max-w-lg whitespace-pre-wrap leading-relaxed'>
                  {bio}
                </p>
              )}
            </div>
          </div>

          {bio && (
            <p className='md:hidden text-sm text-zinc-300 px-1 whitespace-pre-wrap'>
              {bio}
            </p>
          )}

          <div className='flex items-center gap-2 w-full md:w-auto mt-2 md:mt-2 shrink-0'>
            <Link
              href='/profile/edit'
              className='flex-1 md:flex-none text-center px-6 py-2 rounded-xl text-sm font-semibold border border-zinc-700 hover:bg-zinc-900 transition-colors'
            >
              Edit Profile
            </Link>
            <button className='w-10 h-10 md:w-9 md:h-9 shrink-0 rounded-xl md:rounded-full bg-[#161619] border border-zinc-800 flex items-center justify-center hover:bg-zinc-800 transition-colors'>
              <Send className='w-4 h-4' />
            </button>
          </div>
        </div>

        {/* === STATISTIK KOTAK - data asli dari GET /api/me === */}
        <div className='mt-8 md:mt-12 mb-6 py-4 px-4'>
          <div className='grid grid-cols-4 divide-x divide-[#27272A] text-center'>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>
                {stats.posts ?? myPosts.length}
              </span>
              <span className='text-xs text-zinc-500'>Post</span>
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>{stats.followers ?? 0}</span>
              <span className='text-xs text-zinc-500'>Followers</span>
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>{stats.following ?? 0}</span>
              <span className='text-xs text-zinc-500'>Following</span>
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-bold'>{stats.likes ?? 0}</span>
              <span className='text-xs text-zinc-500'>Likes</span>
            </div>
          </div>
        </div>

        {/* === TABS GALLERY/BOOKMARK === */}
        <div className='flex w-full border-b border-[#27272A]'>
          <button
            onClick={() => setActiveTab('gallery')}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors border-b-2 ${activeTab === 'gallery' ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
          >
            <ImageIcon className='w-4 h-4' /> Gallery
          </button>
          <button
            onClick={() => setActiveTab('bookmark')}
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors border-b-2 ${activeTab === 'bookmark' ? 'border-white text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
          >
            <Bookmark className='w-4 h-4' /> Bookmark
          </button>
        </div>

        {/* === KONTEN GALLERY / BOOKMARK (3 KOLOM) === */}
        <div className='mt-2 flex flex-col items-center justify-center w-full'>
          {isLoadingActiveList ? (
            <div className='w-8 h-8 border-4 border-[#6936F2] border-t-transparent rounded-full animate-spin mt-10'></div>
          ) : activeList.length > 0 ? (
            <div className='grid grid-cols-3 gap-0.5 md:gap-2 w-full'>
              {activeList.map((post: PostItem) => (
                <div
                  key={post.id || post._id}
                  onClick={() => setSelectedPost(post)}
                  className='aspect-square bg-zinc-900 w-full overflow-hidden relative group cursor-pointer'
                >
                  <img
                    src={post.imageUrl || post.image || post.photo}
                    alt='Post'
                    className='w-full h-full object-cover transition-transform duration-300 group-hover:scale-105'
                  />
                  <div className='absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center'></div>
                </div>
              ))}
            </div>
          ) : activeTab === 'gallery' ? (
            <div className='text-center max-w-md px-4 mt-10'>
              <h3 className='text-xl font-bold mb-3'>
                Your story starts here.
              </h3>
              <p className='text-sm text-zinc-500 mb-8 leading-relaxed'>
                Share your first post and let the world see your moments,
                passions, and memories. Make this space truly yours.
              </p>
              <button
                onClick={() => router.push('/add-post')}
                className='px-8 py-3 bg-[#6936F2] hover:bg-[#5225cb] text-white text-sm font-semibold rounded-full transition-all shadow-md shadow-[#6936F2]/10'
              >
                Upload My First Post
              </button>
            </div>
          ) : (
            <div className='text-center mt-10'>
              <h3 className='text-xl font-bold mb-3'>Save for later</h3>
              <p className='text-sm text-zinc-500'>
                Your bookmarked posts will appear here.
              </p>
            </div>
          )}
        </div>
      </main>

      <BottomNav onTriggerAuthModal={() => {}} />

      {selectedPost && (
        <PostDetailModal
          isOpen={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          post={selectedPost as never}
          onDeleteSuccess={handlePostDeleted}
        />
      )}
    </div>
  );
}
