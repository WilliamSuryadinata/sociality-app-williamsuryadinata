'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navbar from '@/components/shared/Navbar';
import BottomNav from '@/components/shared/BottomNav';
import PublicPostCard, { PostData } from '@/components/features/PublicPostCard';
import PostDetailModal from '@/components/features/PostDetailModal';
import AuthModal from '@/components/shared/AuthModal';
import { postApi } from '@/services/api/postApi';
import { Loader2 } from 'lucide-react';

export default function PublicFeedPage() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostData | null>(null);

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  // Mengambil data semua postingan publik dari API
  const {
    data: posts,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['posts', 'public'],
    queryFn: async () => {
      return await postApi.getPublicPosts();
    },
    refetchOnMount: 'always',
    staleTime: 0,
  });

  return (
    <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col pb-24 md:pb-0'>
      <Navbar />

      <main className='flex-1 w-full sm:max-w-2xl sm:mx-auto px-0 sm:px-4 pt-0 sm:pt-6 md:pt-8'>
        <div className='flex flex-col gap-0 sm:gap-6'>
          {isLoading && (
            <div className='flex flex-col items-center justify-center py-20 text-zinc-500'>
              <Loader2 className='w-8 h-8 animate-spin mb-4 text-[#7F51F9]' />
              <p className='text-sm'>Loading posts...</p>
            </div>
          )}

          {isError && (
            <div className='py-10 text-center text-red-400'>
              <p>Failed to load posts. Please try again later.</p>
            </div>
          )}

          {!isLoading && !isError && posts && posts.length > 0
            ? posts.map((post: PostData) => (
                <PublicPostCard
                  key={post.id}
                  post={post}
                  onTriggerAuthModal={openAuthModal}
                  onOpenPostDetail={setSelectedPost}
                />
              ))
            : !isLoading &&
              !isError && (
                <div className='py-10 flex flex-col items-center justify-center text-zinc-500 text-center'>
                  <div className='w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-4'>
                    <svg
                      className='w-8 h-8 text-zinc-600'
                      fill='none'
                      viewBox='0 0 24 24'
                      stroke='currentColor'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={1.5}
                        d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
                      />
                    </svg>
                  </div>
                  <h3 className='text-lg font-semibold text-white mb-1'>
                    No posts yet
                  </h3>
                  <p className='text-sm'>
                    Be the first to share something with the world!
                  </p>
                </div>
              )}
        </div>
      </main>

      <BottomNav onTriggerAuthModal={openAuthModal} />

      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />

      {selectedPost && (
        <PostDetailModal
          isOpen={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          post={selectedPost as never}
          onTriggerAuthModal={openAuthModal}
        />
      )}
    </div>
  );
}
