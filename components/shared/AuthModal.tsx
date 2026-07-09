'use client';

import React from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in'>
      <div className='relative w-full max-w-sm bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-center shadow-xl'>
        <button
          onClick={onClose}
          className='absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors'
        >
          <X className='w-5 h-5' />
        </button>

        <h3 className='text-lg font-semibold text-white mt-2 mb-2'>
          Have you already have account?
        </h3>
        <p className='text-sm text-zinc-400 mb-6'>
          Log in to like, comment, bookmark, and share posts with your friends.
        </p>

        <div className='flex flex-col gap-3'>
          <Link
            href='/login'
            className='w-full py-2.5 bg-transparent border border-[#27272A] hover:bg-zinc-900 text-white font-medium rounded-xl transition-all text-sm block text-center'
          >
            Login
          </Link>
          <Link
            href='/register'
            className='w-full py-2.5 bg-[#6936F2] hover:bg-[#5225cb] text-white font-medium rounded-xl transition-all text-sm block text-center'
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}
