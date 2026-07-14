'use client';

import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface BottomNavProps {
  onTriggerAuthModal: () => void;
}

export default function BottomNav({ onTriggerAuthModal }: BottomNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn } = useAuth();

  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Menentukan menu aktif otomatis dari URL (tanpa ubah state di dalam effect secara langsung)
  const activeTab = React.useMemo(() => {
    if (pathname?.includes('/profile')) return 'profile';
    if (
      pathname?.includes('/add') ||
      pathname?.includes('/add-post') ||
      pathname?.includes('/create')
    )
      return 'add';
    return 'home';
  }, [pathname]);

  // Logika scroll untuk menyembunyikan/menampilkan navbar
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Fungsi saat salah satu menu ditekan
  const handleTabClick = (tab: string) => {
    if (tab === 'home') {
      if (pathname === '/feed' || pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll ke atas jika sudah di feed
      } else {
        router.push('/feed'); // Pindah ke feed jika dari halaman lain
      }
    } else if (tab === 'add') {
      if (isLoggedIn) {
        // --- SUDAH DIUBAH: Langsung pindah ke halaman Add Post ---
        router.push('/add-post');
      } else {
        onTriggerAuthModal(); // Jika belum login, munculkan modal
      }
    } else if (tab === 'profile') {
      if (isLoggedIn) {
        router.push('/profile'); // Jika sudah login, langsung ke profil
      } else {
        onTriggerAuthModal(); // Jika belum login, munculkan modal
      }
    }
  };

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-40 w-max bg-[#121214] border border-[#27272A] rounded-full px-6 py-2.5 shadow-2xl transition-all duration-300 ease-in-out ${
        isVisible
          ? 'bottom-6 translate-y-0 opacity-100'
          : '-bottom-20 translate-y-full opacity-0'
      }`}
    >
      <div className='flex items-center justify-center gap-10'>
        {/* Tombol Home */}
        <button
          onClick={() => handleTabClick('home')}
          className='flex flex-col items-center gap-1 w-12 group focus:outline-none'
        >
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
              activeTab === 'home'
                ? 'bg-[#7F51F9] shadow-md shadow-[#7F51F9]/30'
                : 'bg-transparent'
            }`}
          >
            <svg
              viewBox='0 0 24 24'
              fill='currentColor'
              className={`w-6 h-6 transition-colors duration-300 ${
                activeTab === 'home'
                  ? 'text-white'
                  : 'text-zinc-500 group-hover:text-zinc-300'
              }`}
            >
              <path d='M12 3L4 9v12h5v-7h6v7h5V9z' />
            </svg>
          </div>
          <span
            className={`text-[10px] font-medium transition-colors duration-300 ${
              activeTab === 'home' ? 'text-[#7F51F9]' : 'text-zinc-500'
            }`}
          >
            Home
          </span>
        </button>

        {/* Tombol Add Post (Plus) */}
        <button
          onClick={() => handleTabClick('add')}
          className='flex flex-col items-center gap-1 w-12 group focus:outline-none'
        >
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
              activeTab === 'add'
                ? 'bg-[#7F51F9] shadow-md shadow-[#7F51F9]/30'
                : 'bg-transparent'
            }`}
          >
            <Plus
              className={`w-7 h-7 stroke-[2.5] transition-colors duration-300 ${
                activeTab === 'add'
                  ? 'text-white'
                  : 'text-zinc-500 group-hover:text-zinc-300'
              }`}
            />
          </div>
          <span
            className={`text-[10px] font-medium transition-colors duration-300 ${
              activeTab === 'add' ? 'text-[#7F51F9]' : 'text-zinc-500'
            }`}
          >
            Post
          </span>
        </button>

        {/* Tombol Profile */}
        <button
          onClick={() => handleTabClick('profile')}
          className='flex flex-col items-center gap-1 w-12 group focus:outline-none'
        >
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
              activeTab === 'profile'
                ? 'bg-[#7F51F9] shadow-md shadow-[#7F51F9]/30'
                : 'bg-transparent'
            }`}
          >
            <svg
              viewBox='0 0 24 24'
              fill='currentColor'
              className={`w-6 h-6 transition-colors duration-300 ${
                activeTab === 'profile'
                  ? 'text-white'
                  : 'text-zinc-500 group-hover:text-zinc-300'
              }`}
            >
              <path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z' />
            </svg>
          </div>
          <span
            className={`text-[10px] font-medium transition-colors duration-300 ${
              activeTab === 'profile' ? 'text-[#7F51F9]' : 'text-zinc-500'
            }`}
          >
            Profile
          </span>
        </button>
      </div>
    </div>
  );
}
