'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  User as UserIcon,
  CheckCircle2,
} from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { postApi } from '@/services/api/postApi';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import LikesModal from './Likesmodal';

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
  onOpenPostDetail: (post: PostData) => void;
}

export default function PublicPostCard({
  post,
  onTriggerAuthModal,
  onOpenPostDetail,
}: PublicPostCardProps) {
  const { isLoggedIn, userHandle, avatarUrl: myAvatar } = useCurrentUser();

  const [showMore, setShowMore] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showBookmarkToast, setShowBookmarkToast] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);

  // State lokal buat like/bookmark, di-seed dari props (aman krn tiap post
  // punya key unik di list, jadi React remount instance-nya kalau id beda)
  const [likeCount, setLikeCount] = useState(() => post.likeCount || 0);
  const [likedByMe, setLikedByMe] = useState(() => post.likedByMe || false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const dynamicTime = isMounted ? dayjs(post.createdAt).fromNow() : '';

  // Foto profil sendiri belum ke-upload ke backend (avatarUrl API masih
  // null), jadi kalau ini post kita sendiri, pakai avatar lokal.
  const authorAvatar =
    post.author?.username === userHandle && myAvatar
      ? myAvatar
      : post.author?.avatarUrl;

  const handleShareClick = () => setIsShareOpen(!isShareOpen);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${post.id}`);
    alert('Link copied to clipboard!');
    setIsShareOpen(false);
  };

  const handleToggleLike = async () => {
    if (!isLoggedIn) {
      onTriggerAuthModal();
      return;
    }
    const newLiked = !likedByMe;
    setLikedByMe(newLiked);
    setLikeCount((prev) => (newLiked ? prev + 1 : prev - 1));

    try {
      if (newLiked) await postApi.likePost(String(post.id));
      else await postApi.unlikePost(String(post.id));
    } catch (error) {
      setLikedByMe(!newLiked);
      setLikeCount((prev) => (!newLiked ? prev + 1 : prev - 1));
    }
  };

  const handleToggleBookmark = async () => {
    if (!isLoggedIn) {
      onTriggerAuthModal();
      return;
    }
    const newBookmarked = !isBookmarked;
    setIsBookmarked(newBookmarked);

    try {
      if (newBookmarked) {
        await postApi.bookmarkPost(String(post.id));
        setShowBookmarkToast(true);
        setTimeout(() => setShowBookmarkToast(false), 3000);
      } else {
        await postApi.unbookmarkPost(String(post.id));
      }
    } catch (error) {
      setIsBookmarked(!newBookmarked);
      alert('Failed to update bookmark.');
    }
  };

  const handleCommentClick = () => {
    // Komentar selalu ditampilkan lewat modal detail (sekalian bisa nulis
    // komentar kalau udah login). Kalau belum login, modal tetap kebuka
    // supaya bisa baca komentar orang lain, tapi nulis komentar akan
    // memicu AuthModal dari dalam modal itu sendiri.
    onOpenPostDetail(post);
  };

  return (
    <div className='w-full sm:max-w-xl bg-transparent sm:bg-[#121214] border-b border-[#1F1F22] sm:border sm:rounded-2xl overflow-hidden sm:mx-auto mb-0 sm:mb-8 text-white sm:shadow-md relative'>
      {/* Toast sukses bookmark */}
      {showBookmarkToast && (
        <div className='fixed top-6 right-6 z-[70] flex items-center gap-3 bg-[#10B981] text-white px-5 py-3 rounded-xl shadow-lg shadow-emerald-900/50 animate-fade-in'>
          <span className='text-sm font-semibold'>
            Successful save bookmark
          </span>
          <CheckCircle2 className='w-5 h-5' />
        </div>
      )}

      {/* Info Kreator */}
      <div className='flex items-center gap-3 p-4'>
        <Link
          href={`/profile/${post.author?.username}`}
          className='w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0'
        >
          {authorAvatar ? (
            <img
              src={authorAvatar}
              alt={post.author.username}
              className='w-full h-full object-cover'
            />
          ) : (
            <UserIcon className='w-5 h-5 text-zinc-400' />
          )}
        </Link>
        <div className='flex flex-col'>
          <Link
            href={`/profile/${post.author?.username}`}
            className='font-semibold text-sm hover:underline cursor-pointer'
          >
            {post.author?.username}
          </Link>
          <span className='text-xs text-zinc-500'>{dynamicTime}</span>
        </div>
      </div>

      {/* Gambar Postingan - klik buka detail lengkap */}
      <button
        onClick={() => onOpenPostDetail(post)}
        className='w-full aspect-square bg-zinc-900 relative block'
      >
        <img
          src={post.imageUrl}
          alt='Post content'
          className='w-full h-full object-cover'
          loading='lazy'
        />
      </button>

      {/* Toolbar Icon */}
      <div className='p-4 pb-2 flex items-center justify-between relative'>
        <div className='flex items-center gap-4'>
          <div className='flex items-center gap-1.5'>
            <button
              onClick={handleToggleLike}
              className={`flex items-center transition-colors group focus:outline-none ${
                likedByMe ? 'text-red-500' : 'text-zinc-400 hover:text-red-500'
              }`}
            >
              <Heart
                className={`w-5 h-5 group-hover:scale-110 transition-transform ${
                  likedByMe ? 'fill-red-500' : ''
                }`}
              />
            </button>
            <button
              onClick={() => setShowLikesModal(true)}
              className='text-xs font-medium text-zinc-400 hover:underline focus:outline-none'
            >
              {likeCount || 0}
            </button>
          </div>

          <button
            onClick={handleCommentClick}
            className='flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors group focus:outline-none'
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
          onClick={handleToggleBookmark}
          className={`p-1.5 border rounded-lg transition-transform active:scale-95 focus:outline-none ${
            isBookmarked
              ? 'border-white bg-white'
              : 'border-white bg-black hover:bg-zinc-900'
          }`}
        >
          <Bookmark
            className={`w-4 h-4 stroke-2 ${
              isBookmarked
                ? 'fill-black stroke-black'
                : 'fill-none stroke-white'
            }`}
          />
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

        {post.commentCount > 0 && (
          <button
            onClick={handleCommentClick}
            className='text-xs text-zinc-500 hover:text-zinc-300 mt-1'
          >
            View all {post.commentCount} comments
          </button>
        )}
      </div>

      <LikesModal
        isOpen={showLikesModal}
        onClose={() => setShowLikesModal(false)}
        postId={String(post.id)}
        onTriggerAuthModal={onTriggerAuthModal}
      />
    </div>
  );
}
