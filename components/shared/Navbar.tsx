'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Menu, X, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Baca status login langsung dari localStorage tanpa setState di effect,
  // dan auto-update begitu login/register/logout terjadi (lihat notifyAuthChange).
  const { isLoggedIn, userName } = useAuth();

  return (
    <nav className='sticky top-0 z-40 w-full bg-[#0c0c0d] border-b border-[#1F1F22] px-4 py-3 md:px-8'>
      <div className='max-w-6xl mx-auto flex items-center justify-between relative h-10'>
        {/* Kiri: Logo Sunburst & Nama */}
        <Link
          href='/feed'
          className='flex items-center gap-2 text-white group shrink-0'
        >
          <svg
            className='w-7 h-7 text-white fill-current transition-transform group-hover:rotate-45 duration-300'
            viewBox='0 0 24 24'
          >
            <path d='M12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm0 1a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0-6a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2a.5.5 0 0 1 .5-.5Zm0 17a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2a.5.5 0 0 1 .5-.5ZM4.22 4.22a.5.5 0 0 1 .7 0l1.42 1.42a.5.5 0 1 1-.7.7L4.22 4.92a.5.5 0 0 1 0-.7Zm13.44 13.44a.5.5 0 0 1 .7 0l1.42 1.42a.5.5 0 1 1-.7.7l-1.42-1.42a.5.5 0 0 1 0-.7ZM1.5 12a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5Zm17 0a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5ZM4.22 19.78a.5.5 0 0 1 0-.7l1.42-1.42a.5.5 0 1 1 .7.7l-1.42 1.42a.5.5 0 0 1-.7 0Zm13.44-13.44a.5.5 0 0 1 0-.7l1.42-1.42a.5.5 0 1 1 .7.7l-1.42 1.42a.5.5 0 0 1-.7 0Z' />
          </svg>
          <span className='font-bold text-lg tracking-wide'>Sociality</span>
        </Link>

        {/* Tengah: Kotak Pencarian */}
        <div className='absolute left-1/2 -translate-x-1/2 w-full max-w-[280px] md:max-w-md hidden sm:block z-10'>
          <div className='relative w-full'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500' />
            <input
              type='text'
              placeholder='search'
              className='w-full bg-[#161619] border border-[#27272A] rounded-full pl-10 pr-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#7F51F9] transition-colors'
            />
          </div>
        </div>

        {/* Kanan: Desktop (Jika Login Tampil Profil, Jika Belum Tampil Tombol) */}
        <div className='hidden sm:flex items-center gap-3 shrink-0 ml-auto z-10'>
          {isLoggedIn ? (
            <Link
              href='/profile'
              className='flex items-center gap-2 hover:bg-zinc-900 py-1.5 px-3 rounded-full transition-colors border border-transparent hover:border-[#27272A]'
            >
              <div className='w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700'>
                <UserIcon className='w-4 h-4 text-zinc-400' />
              </div>
              <span className='text-sm font-semibold text-white'>
                {userName}
              </span>
            </Link>
          ) : (
            <>
              <Link
                href='/login'
                className='px-10 py-2 rounded-full text-sm font-semibold text-zinc-300 hover:text-white transition-all hover:bg-zinc-900 bg-transparent border border-gray-600'
              >
                Login
              </Link>
              <Link
                href='/register'
                className='px-10 py-2 bg-[#6936F2] hover:bg-[#5225cb] text-white text-sm font-semibold rounded-full transition-all shadow-md shadow-[#6936F2]/10'
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Kanan: Mobile Icons */}
        <div className='flex sm:hidden items-center gap-4 ml-auto'>
          <button className='text-zinc-300 hover:text-white focus:outline-none'>
            <Search className='w-5 h-5' />
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className='text-zinc-300 hover:text-white focus:outline-none transition-transform'
          >
            {isMobileMenuOpen ? (
              <X className='w-6 h-6' />
            ) : (
              <Menu className='w-6 h-6' />
            )}
          </button>
        </div>
      </div>

      {/* Dropdown Mobile */}
      {isMobileMenuOpen && (
        <div className='absolute top-full left-0 w-full bg-[#0c0c0d] border-b border-[#1F1F22] p-4 flex sm:hidden flex-row justify-center gap-3 shadow-xl z-30 animate-fade-in'>
          {isLoggedIn ? (
            <Link
              href='/profile'
              onClick={() => setIsMobileMenuOpen(false)}
              className='w-full flex items-center justify-center gap-2 py-2.5 bg-[#161619] border border-[#27272A] rounded-full'
            >
              <UserIcon className='w-4 h-4 text-zinc-400' />
              <span className='text-sm font-semibold text-white'>
                {userName}
              </span>
            </Link>
          ) : (
            <>
              <Link
                href='/login'
                onClick={() => setIsMobileMenuOpen(false)}
                className='flex-1 text-center py-2.5 rounded-full text-sm font-semibold text-zinc-300 hover:text-white transition-all hover:bg-zinc-900 bg-transparent border border-gray-600'
              >
                Login
              </Link>
              <Link
                href='/register'
                onClick={() => setIsMobileMenuOpen(false)}
                className='flex-1 text-center py-2.5 bg-[#6936F2] hover:bg-[#5225cb] text-white text-sm font-semibold rounded-full transition-all shadow-md shadow-[#6936F2]/10'
              >
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
