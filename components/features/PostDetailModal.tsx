'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  MoreHorizontal,
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Smile,
  Trash2,
  AlertTriangle,
  Share2,
  User as UserIcon,
  CheckCircle2,
} from 'lucide-react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { postApi } from '@/services/api/postApi';
import LikesModal from './Likesmodal';

// === INTERFACE - disamakan dengan response ASLI GET /api/posts/{id} ===
export interface PostAuthor {
  id?: number;
  username?: string;
  name?: string;
  avatarUrl?: string | null;
}
export interface PostComment {
  id?: string | number;
  user?: PostAuthor;
  author?: PostAuthor;
  text?: string;
  content?: string;
  createdAt?: string;
}
export interface PostData {
  id?: string | number;
  author?: PostAuthor;
  user?: PostAuthor;
  imageUrl?: string;
  caption?: string;
  createdAt?: string;
  likeCount?: number;
  commentCount?: number;
  likedByMe?: boolean;
  comments?: PostComment[];
}

interface PostDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: PostData | null;
  onDeleteSuccess?: () => void;
  onTriggerAuthModal?: () => void;
}

const getTimeAgo = (dateString?: string) => {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffInSeconds < 60) return 'Just now';
  const intervals: { [key: string]: number } = {
    years: 31536000,
    months: 2592000,
    days: 86400,
    hours: 3600,
    minutes: 60,
  };
  for (const [key, seconds] of Object.entries(intervals)) {
    const interval = Math.floor(diffInSeconds / seconds);
    if (interval >= 1) return `${interval} ${key} ago`;
  }
  return 'Just now';
};

// Komponen top-level supaya state `error`-nya gak ke-reset tiap
// PostDetailModal re-render.
function SafeAvatar({ src, alt }: { src?: string | null; alt: string }) {
  const [error, setError] = useState(false);
  if (!src || error) {
    return (
      <div className='w-full h-full bg-zinc-800 flex items-center justify-center'>
        <UserIcon className='w-1/2 h-1/2 text-zinc-500' />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className='w-full h-full object-cover'
    />
  );
}

export default function PostDetailModal({
  isOpen,
  onClose,
  post,
  onDeleteSuccess,
  onTriggerAuthModal,
}: PostDetailModalProps) {
  const {
    isLoggedIn,
    userName,
    userHandle,
    avatarUrl: myAvatar,
  } = useCurrentUser();

  const [commentText, setCommentText] = useState<string>('');
  const [comments, setComments] = useState<PostComment[]>(
    () => post?.comments ?? []
  );

  const [likesCount, setLikesCount] = useState<number>(
    () => post?.likeCount ?? 0
  );
  const [isLiked, setIsLiked] = useState<boolean>(() =>
    Boolean(post?.likedByMe)
  );
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);

  // Data post LENGKAP hasil fetch GET /api/posts/{id} - dipakai buat nampilin
  // author/caption/image yang akurat, soalnya data yang dikirim dari beberapa
  // sumber list (misal /api/me/saved) gak selalu punya field author sama sekali.
  const [fetchedPost, setFetchedPost] = useState<PostData | null>(null);

  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [showBookmarkToast, setShowBookmarkToast] = useState<boolean>(false);
  const [showLikesModal, setShowLikesModal] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const postId = String(post?.id ?? '');

  // Foto profil sendiri belum ke-upload ke backend (avatarUrl API masih
  // null), jadi kalau ini avatar kita sendiri, pakai avatar lokal.
  const resolveAvatar = (person?: PostAuthor) => {
    if (person?.username && person.username === userHandle && myAvatar) {
      return myAvatar;
    }
    return person?.avatarUrl;
  };

  const requireAuth = (): boolean => {
    if (!isLoggedIn) {
      onTriggerAuthModal?.();
      return false;
    }
    return true;
  };

  // Ambil data ASLI dari server tiap modal dibuka. GET /api/posts/{id} dan
  // GET /api/posts/{id}/comments itu public, jadi tetap di-fetch walau
  // belum login (biar author/caption/comments tetap akurat). Status bookmark
  // aja yang butuh login (karena /api/me/saved itu private).
  useEffect(() => {
    if (!isOpen || !postId) return;
    let cancelled = false;

    (async () => {
      try {
        const [detail, freshComments] = await Promise.all([
          postApi.getPostDetail(postId),
          postApi.getPostComments(postId),
        ]);
        if (cancelled) return;

        setFetchedPost(detail);
        setLikesCount(detail?.likeCount ?? 0);
        setIsLiked(Boolean(detail?.likedByMe));
        setComments(Array.isArray(freshComments) ? freshComments : []);

        if (isLoggedIn) {
          const savedPosts = await postApi.getSavedPosts().catch(() => []);
          if (cancelled) return;
          const savedList: PostData[] = Array.isArray(savedPosts)
            ? savedPosts
            : savedPosts?.data || savedPosts?.posts || [];
          setIsBookmarked(savedList.some((p) => String(p.id) === postId));
        }
      } catch (error) {
        console.error('Failed to load fresh post detail/comments:', error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, postId, isLoggedIn]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      )
        setShowDropdown(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isOpen || !post) return null;

  // Aman dihitung di sini - TypeScript udah tau `post` gak mungkin null lagi
  // setelah guard di atas, jadi `displayPost` otomatis ke-infer non-null juga.
  const displayPost = fetchedPost ?? post;
  const isMyPost =
    displayPost.author?.username === userHandle ||
    displayPost.user?.username === userHandle;

  // ==========================================
  // FUNGSI AKSI YANG TERSAMBUNG KE DATABASE
  // ==========================================

  const handlePostComment = async () => {
    if (!requireAuth()) return;
    if (!commentText.trim() || !postId) return;

    const newComment: PostComment = {
      id: `temp-${Date.now()}`,
      author: { name: userName, username: userHandle, avatarUrl: myAvatar },
      text: commentText,
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => [newComment, ...prev]);
    const textToSend = commentText;
    setCommentText('');

    try {
      await postApi.addComment(postId, textToSend);
      const freshComments = await postApi.getPostComments(postId);
      setComments(Array.isArray(freshComments) ? freshComments : []);
    } catch (error) {
      setComments((prev) => prev.filter((c) => c.id !== newComment.id));
      alert('Failed to post comment.');
    }
  };

  const handleToggleLike = async () => {
    if (!requireAuth()) return;
    if (!postId) return;
    const newLikedStatus = !isLiked;

    setIsLiked(newLikedStatus);
    setLikesCount((prev) => (newLikedStatus ? prev + 1 : prev - 1));

    try {
      if (newLikedStatus) await postApi.likePost(postId);
      else await postApi.unlikePost(postId);
    } catch (error) {
      setIsLiked(!newLikedStatus);
      setLikesCount((prev) => (!newLikedStatus ? prev + 1 : prev - 1));
    }
  };

  const handleToggleBookmark = async () => {
    if (!requireAuth()) return;
    if (!postId) return;
    const newBookmarkStatus = !isBookmarked;
    setIsBookmarked(newBookmarkStatus);

    try {
      if (newBookmarkStatus) {
        await postApi.bookmarkPost(postId);
        setShowBookmarkToast(true);
        setTimeout(() => setShowBookmarkToast(false), 3000);
      } else {
        await postApi.unbookmarkPost(postId);
      }
    } catch (error) {
      setIsBookmarked(!newBookmarkStatus);
      alert('Failed to update bookmark.');
    }
  };

  const handleDeletePost = async () => {
    if (!requireAuth()) return;
    if (
      !postId ||
      !window.confirm('Are you sure you want to delete this post?')
    )
      return;
    try {
      setIsDeleting(true);
      await postApi.deletePost(postId);
      if (onDeleteSuccess) onDeleteSuccess();
      onClose();
    } catch (error) {
      alert('Failed to delete post.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center bg-black/95 md:bg-black/80 md:backdrop-blur-sm transition-opacity'>
      {showBookmarkToast && (
        <div className='fixed top-6 right-6 z-[70] flex items-center gap-3 bg-[#10B981] text-white px-5 py-3 rounded-xl shadow-lg shadow-emerald-900/50 animate-fade-in'>
          <span className='text-sm font-semibold'>
            Successful save bookmark
          </span>
          <CheckCircle2 className='w-5 h-5' />
        </div>
      )}

      <button
        onClick={onClose}
        className='hidden md:flex absolute top-6 right-6 p-2 bg-zinc-900/50 hover:bg-zinc-800 rounded-full text-white transition-colors z-50'
      >
        <X className='w-6 h-6' />
      </button>

      <div className='w-full h-full md:h-auto md:max-h-[90vh] max-w-5xl bg-[#0B0B0C] md:bg-[#121214] md:rounded-xl flex flex-col md:flex-row shadow-2xl overflow-hidden relative'>
        <div className='w-full md:w-[55%] min-h-[30vh] max-h-[45vh] md:max-h-none md:h-auto bg-black flex items-center justify-center relative shrink-0'>
          <button
            onClick={onClose}
            className='md:hidden absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-md rounded-full text-white z-10'
          >
            <X className='w-5 h-5' />
          </button>
          <img
            src={displayPost.imageUrl}
            alt='Post Detail'
            className='w-full h-full object-contain'
          />
        </div>

        <div className='w-full md:w-[45%] flex flex-col flex-1 bg-[#0B0B0C]'>
          <div className='flex items-center justify-between p-3 md:p-4 border-b border-[#27272A] shrink-0'>
            <div className='flex items-center gap-2.5'>
              <div className='w-9 h-9 md:w-10 md:h-10 rounded-full overflow-hidden shrink-0'>
                <SafeAvatar
                  src={
                    resolveAvatar(displayPost.author) ||
                    resolveAvatar(displayPost.user)
                  }
                  alt='Author'
                />
              </div>
              <div className='flex flex-col'>
                <span className='text-sm font-bold text-white'>
                  {displayPost.author?.name || displayPost.user?.name}
                </span>
                <span className='text-xs text-zinc-500'>
                  {getTimeAgo(displayPost.createdAt)}
                </span>
              </div>
            </div>

            <div className='relative' ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className='p-2 hover:bg-zinc-900 rounded-full'
              >
                <MoreHorizontal className='w-5 h-5 text-zinc-400' />
              </button>
              {showDropdown && (
                <div className='absolute right-0 mt-2 w-40 bg-[#161619] border border-[#27272A] rounded-xl shadow-xl overflow-hidden z-20'>
                  {isMyPost ? (
                    <button
                      onClick={handleDeletePost}
                      disabled={isDeleting}
                      className='w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 text-sm font-semibold'
                    >
                      <Trash2 className='w-4 h-4' />{' '}
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                  ) : (
                    <>
                      <button className='w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 text-sm font-semibold'>
                        <AlertTriangle className='w-4 h-4' /> Report
                      </button>
                      <button className='w-full flex items-center gap-3 px-4 py-3 text-white hover:bg-zinc-800 text-sm font-semibold border-t border-[#27272A]'>
                        <Share2 className='w-4 h-4' /> Share
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className='flex-1 overflow-y-auto custom-scrollbar p-3 md:p-4 flex flex-col gap-3'>
            {displayPost.caption && (
              <div className='text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed pb-3 border-b border-[#27272A]'>
                {displayPost.caption}
              </div>
            )}
            <h4 className='text-sm font-bold text-white'>Comments</h4>
            {comments.length > 0 ? (
              <div className='flex flex-col gap-4 mt-1'>
                {comments.map((comment: PostComment, index: number) => {
                  const commenter = comment.author || comment.user;
                  return (
                    <div
                      key={comment.id || index}
                      className='flex flex-col gap-1.5 pb-3 border-b border-[#27272A]/50 last:border-0'
                    >
                      <div className='flex items-center gap-2.5'>
                        <div className='w-7 h-7 rounded-full overflow-hidden shrink-0'>
                          <SafeAvatar
                            src={resolveAvatar(commenter)}
                            alt='Commenter'
                          />
                        </div>
                        <div className='flex items-center gap-2'>
                          <span className='text-sm font-bold text-white'>
                            {commenter?.name || commenter?.username}
                          </span>
                          <span className='text-[10px] text-zinc-500'>
                            {getTimeAgo(comment.createdAt)}
                          </span>
                        </div>
                      </div>
                      <p className='text-sm text-zinc-300 pl-[38px] whitespace-pre-wrap'>
                        {comment.text || comment.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className='flex-1 flex flex-col items-center justify-center text-zinc-500 py-6'>
                <MessageCircle className='w-8 h-8 mb-2 opacity-20' />
                <p className='text-sm'>
                  {isLoggedIn
                    ? 'No comments yet.'
                    : 'Login to see and add comments.'}
                </p>
              </div>
            )}
          </div>

          <div className='p-3 md:p-4 border-t border-[#27272A] flex flex-col gap-3 shrink-0'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-4'>
                <button
                  onClick={handleToggleLike}
                  className='flex items-center gap-1.5 group focus:outline-none'
                >
                  <Heart
                    className={`w-6 h-6 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : 'text-zinc-100 group-hover:text-zinc-400'}`}
                  />
                </button>
                <button
                  onClick={() => setShowLikesModal(true)}
                  className='text-sm font-medium text-zinc-100 hover:underline focus:outline-none -ml-2.5'
                >
                  {likesCount}
                </button>
                <button className='flex items-center gap-1.5 group focus:outline-none'>
                  <MessageCircle className='w-6 h-6 text-zinc-100 group-hover:text-zinc-400 transition-colors' />
                  <span className='text-sm font-medium'>{comments.length}</span>
                </button>
                <button className='flex items-center gap-1.5 group focus:outline-none'>
                  <Send className='w-6 h-6 text-zinc-100 group-hover:text-zinc-400 transition-colors -mt-1' />
                </button>
              </div>
              <button
                onClick={handleToggleBookmark}
                className='focus:outline-none'
              >
                <Bookmark
                  className={`w-6 h-6 transition-colors ${isBookmarked ? 'fill-white text-white' : 'text-zinc-100 hover:text-zinc-400'}`}
                />
              </button>
            </div>

            <div className='flex items-center gap-3 bg-[#161619] border border-[#27272A] rounded-full px-4 py-2 mt-1'>
              <button className='text-zinc-400 hover:text-white transition-colors shrink-0'>
                <Smile className='w-5 h-5' />
              </button>
              <input
                type='text'
                placeholder={isLoggedIn ? 'Add Comment...' : 'Login to comment'}
                value={commentText}
                onFocus={() => {
                  if (!isLoggedIn) onTriggerAuthModal?.();
                }}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                className='flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none'
              />
              <button
                onClick={handlePostComment}
                disabled={isLoggedIn && !commentText.trim()}
                className={`text-sm font-bold transition-colors shrink-0 ${!isLoggedIn || commentText.trim() ? 'text-[#7F51F9] hover:text-white' : 'text-zinc-600 cursor-not-allowed'}`}
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>

      <LikesModal
        isOpen={showLikesModal}
        onClose={() => setShowLikesModal(false)}
        postId={postId}
        onTriggerAuthModal={onTriggerAuthModal}
      />
    </div>
  );
}
