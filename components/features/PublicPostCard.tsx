'use client';

import React, { useState, useEffect } from 'react';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  User as UserIcon,
} from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

// Struktur SAMA PERSIS dengan response asli GET /api/posts & GET /api/posts/{id}
export interface PostData {
  id: number | string;
  caption: string;
  imageUrl: string;
  createdAt: string;
  author: {
    id?: number;
    name: string;
    username: string;
    avatarUrl: string | null;
  };
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

interface PublicPostCardProps {
  post: PostData;
  onTriggerAuthModal: () => void;
}

export default function PublicPostCard({
  post,
  onTriggerAuthModal,
}: PublicPostCardProps) {
  const [showMore, setShowMore] = useState(false);
  const [showCommentSection, setShowCommentSection] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
    }, 0);

    // Membersihkan timer saat komponen di-unmount
    return () => clearTimeout(timer);
  }, []);

  const dynamicTime = isMounted ? dayjs(post.createdAt).fromNow() : '';

  const handleShareClick = () => {
    setIsShareOpen(!isShareOpen);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${post.id}`);
    alert('Link copied to clipboard!');
    setIsShareOpen(false);
  };

  return (
    <div className='w-full max-w-xl bg-[#121214] border border-[#1F1F22] rounded-2xl overflow-hidden mx-auto mb-8 text-white shadow-md'>
      {/* Info Kreator - Menggunakan post.author */}
      <div className='flex items-center gap-3 p-4'>
        <div className='w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0'>
          {post.author?.avatarUrl ? (
            <img
              src={post.author.avatarUrl}
              alt={post.author.username}
              className='w-full h-full object-cover'
            />
          ) : (
            <UserIcon className='w-5 h-5 text-zinc-400' />
          )}
        </div>
        <div className='flex flex-col'>
          <span className='font-semibold text-sm hover:underline cursor-pointer'>
            {post.author?.username}
          </span>
          <span className='text-xs text-zinc-500'>{dynamicTime}</span>
        </div>
      </div>

      {/* Gambar Postingan */}
      <div className='w-full aspect-square bg-zinc-900 relative'>
        <img
          src={post.imageUrl}
          alt='Post content'
          className='w-full h-full object-cover'
          loading='lazy'
        />
      </div>

      {/* Toolbar Icon */}
      <div className='p-4 pb-2 flex items-center justify-between relative'>
        <div className='flex items-center gap-4'>
          <button
            onClick={onTriggerAuthModal}
            className={`flex items-center gap-1.5 transition-colors group focus:outline-none ${
              post.likedByMe
                ? 'text-red-500'
                : 'text-zinc-400 hover:text-red-500'
            }`}
          >
            <Heart
              className={`w-5 h-5 group-hover:scale-110 transition-transform ${
                post.likedByMe ? 'fill-red-500' : ''
              }`}
            />
            <span className='text-xs font-medium text-zinc-400'>
              {post.likeCount || 0}
            </span>
          </button>

          <button
            onClick={() => setShowCommentSection(!showCommentSection)}
            className={`flex items-center gap-1.5 transition-colors group focus:outline-none ${showCommentSection ? 'text-[#7F51F9]' : 'text-zinc-400 hover:text-white'}`}
          >
            <MessageCircle className='w-5 h-5 group-hover:scale-110 transition-transform' />
            <span className='text-xs font-medium text-zinc-400'>
              {post.commentCount || 0}
            </span>
          </button>

          <div className='relative'>
            <button
              onClick={handleShareClick}
              className={`flex items-center gap-1.5 transition-colors group focus:outline-none ${isShareOpen ? 'text-blue-400' : 'text-zinc-400 hover:text-white'}`}
            >
              <Send className='w-5 h-5 group-hover:scale-110 transition-transform' />
              <span className='text-xs font-medium text-zinc-400'>0</span>
            </button>

            {isShareOpen && (
              <div className='absolute left-0 mt-2 w-48 bg-[#161619] border border-[#27272A] rounded-xl p-2 shadow-xl z-10 flex flex-col gap-1 text-xs'>
                <button
                  onClick={copyToClipboard}
                  className='text-left px-3 py-1.5 hover:bg-zinc-800 rounded-lg transition-colors'
                >
                  Copy Link
                </button>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(window.location.origin)}`}
                  target='_blank'
                  rel='noreferrer'
                  className='text-left px-3 py-1.5 hover:bg-zinc-800 rounded-lg transition-colors block'
                >
                  WhatsApp
                </a>
                <a
                  href='https://facebook.com'
                  target='_blank'
                  rel='noreferrer'
                  className='text-left px-3 py-1.5 hover:bg-zinc-800 rounded-lg transition-colors block'
                >
                  Facebook
                </a>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onTriggerAuthModal}
          className='p-1.5 border border-white bg-black hover:bg-zinc-900 rounded-lg text-white transition-transform active:scale-95 focus:outline-none'
        >
          <Bookmark className='w-4 h-4 fill-none stroke-white stroke-2' />
        </button>
      </div>

      {/* Bagian Deskripsi */}
      <div className='px-4 pb-4 text-sm'>
        <div className='mb-1'>
          <span className='font-semibold mr-2'>{post.author?.username}</span>
          <span className='text-zinc-300'>
            {showMore ? post.caption : `${post.caption?.slice(0, 100) || ''}`}
          </span>
          {post.caption && post.caption.length > 100 && (
            <button
              onClick={() => setShowMore(!showMore)}
              className='text-[#7F51F9] font-medium ml-1 hover:underline text-xs'
            >
              {showMore ? 'Show less' : '...show more'}
            </button>
          )}
        </div>

        {/* Input Komen (Dibatasi dengan Auth Modal karena belum login) */}
        {showCommentSection && (
          <div className='mt-4 border-t border-[#1F1F22] pt-3 animate-fade-in'>
            <p className='text-xs font-semibold text-zinc-500 mb-2'>
              Comments (API tidak memuat list komentar di halaman Home)
            </p>
            <div className='flex gap-2'>
              <input
                type='text'
                placeholder='Write a comment...'
                onClick={onTriggerAuthModal}
                readOnly
                className='flex-1 bg-[#161619] border border-[#27272A] rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 cursor-pointer focus:outline-none'
              />
              <button
                onClick={onTriggerAuthModal}
                className='px-3 py-1.5 bg-[#7F51F9] text-white text-xs font-semibold rounded-xl'
              >
                Post
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
