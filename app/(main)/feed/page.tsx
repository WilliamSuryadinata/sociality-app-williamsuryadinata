'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/shared/Navbar';
import BottomNav from '@/components/shared/BottomNav';
import PublicPostCard, { PostData } from '@/components/features/PublicPostCard';
import AuthModal from '@/components/shared/AuthModal';
import FeedExploreTabs, {
  FeedTab,
} from '@/components/features/Feedexploretabs';
import { postApi } from '@/services/api/postApi';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

export default function PublicFeedPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<FeedTab>('explore');

  const { isLoggedIn } = useAuth();

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  // Feed (following-only) itu private -> kalau belum login, jangan pindah tab,
  // munculkan AuthModal aja.
  const handleTabChange = (tab: FeedTab) => {
    if (tab === 'feed' && !isLoggedIn) {
      openAuthModal();
      return;
    }
    setActiveTab(tab);
  };

  // Mengambil data asli dari API - sumbernya beda tergantung tab aktif
  // Explore -> GET /api/posts (semua post publik)
  // Feed    -> GET /api/feed (hanya post dari akun yang di-follow, wajib login)
  const {
    data: posts,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['posts', activeTab],
    queryFn: () =>
      activeTab === 'feed' ? postApi.getFeed() : postApi.getPublicPosts(),
    enabled: activeTab === 'explore' || (activeTab === 'feed' && isLoggedIn),
  });

  return (
    <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col pb-28 selection:bg-[#7F51F9]/30'>
      <Navbar />

      <main className='flex-1 w-full max-w-4xl mx-auto px-4 pt-6 md:pt-10'>
        <FeedExploreTabs value={activeTab} onChange={handleTabChange} />

        <div className='w-full flex flex-col items-center'>
          {/* Tampilan saat API masih loading */}
          {isLoading && (
            <div className='flex flex-col items-center justify-center py-20 text-zinc-500'>
              <Loader2 className='w-8 h-8 animate-spin mb-4 text-[#7F51F9]' />
              <p className='text-sm'>Loading posts...</p>
            </div>
          )}

          {/* Tampilan jika API error atau gagal diakses */}
          {isError && (
            <div className='py-10 text-center text-red-400'>
              <p>Failed to load posts. Please try again later.</p>
            </div>
          )}

          {/* Render data jika berhasil */}
          {!isLoading && !isError && posts && posts.length > 0
            ? posts.map((post: PostData) => (
                <PublicPostCard
                  key={post.id} // Sesuaikan ID dengan struktur DB (SQL vs MongoDB)
                  post={post}
                  onTriggerAuthModal={openAuthModal}
                />
              ))
            : // Jika data kosong
              !isLoading &&
              !isError && (
                <div className='py-10 text-center text-zinc-500'>
                  <p>
                    {activeTab === 'feed'
                      ? "You're not following anyone yet, or they haven't posted."
                      : 'No posts available right now.'}
                  </p>
                </div>
              )}
        </div>
      </main>

      <BottomNav onTriggerAuthModal={openAuthModal} />
      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />
    </div>
  );
}
