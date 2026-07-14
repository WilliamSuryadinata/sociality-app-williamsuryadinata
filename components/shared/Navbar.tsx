'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Search, Menu, X, User as UserIcon, LogOut } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth, notifyAuthChange } from '@/hooks/useAuth';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { userApi } from '@/services/api/Userapi';

interface SearchUser {
  id?: number | string;
  name?: string;
  username?: string;
  avatarUrl?: string | null;
}

function SearchResultRow({
  user,
  onNavigate,
}: {
  user: SearchUser;
  onNavigate: () => void;
}) {
  const [avatarError, setAvatarError] = useState(false);

  return (
    <Link
      href={`/profile/${user.username}`}
      onClick={onNavigate}
      className='flex items-center gap-3 px-4 py-3 hover:bg-zinc-900 transition-colors'
    >
      <div className='w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden shrink-0'>
        {user.avatarUrl && !avatarError ? (
          <img
            src={user.avatarUrl}
            alt={user.username}
            className='w-full h-full object-cover'
            onError={() => setAvatarError(true)}
          />
        ) : (
          <UserIcon className='w-5 h-5 text-zinc-400' />
        )}
      </div>
      <div className='flex flex-col min-w-0'>
        <span className='text-sm font-bold text-white truncate'>
          {user.name}
        </span>
        <span className='text-sm text-zinc-500 truncate'>{user.username}</span>
      </div>
    </Link>
  );
}

function SearchEmptyState() {
  return (
    <div className='flex flex-col items-center justify-center py-16 px-4 text-center'>
      <h3 className='text-base font-bold text-white mb-1'>No results found</h3>
      <p className='text-sm text-zinc-500'>Change your keyword</p>
    </div>
  );
}

export default function Navbar() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const { isLoggedIn } = useAuth();
  const { userName, userHandle, avatarUrl: userAvatar } = useCurrentUser();
  const [avatarError, setAvatarError] = useState(false);

  // Debounce: tunggu 300ms setelah user berhenti ngetik baru fetch ke server.
  // Ini termasuk pemakaian effect yang sah - nunggu timer (sistem eksternal),
  // bukan sekadar baca ulang state yang udah ada.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchResults, isFetching: isSearching } = useQuery({
    queryKey: ['search-users', debouncedQuery],
    queryFn: () => userApi.searchUsers(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });

  const results: SearchUser[] = Array.isArray(searchResults)
    ? searchResults
    : [];
  const showDropdown = debouncedQuery.length > 0;

  const closeSearch = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setIsMobileSearchOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userHandle');
    localStorage.removeItem('userAvatar');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userPhone');
    localStorage.removeItem('userBio');

    // Hapus SEMUA cache React Query (profil, feed, saved posts, dll) -
    // biar gak ada data akun lama yang "nyangkut" begitu login akun lain.
    queryClient.clear();

    // Kasih tau semua komponen yang pakai useAuth (isLoggedIn dsb) supaya
    // langsung update, bukan nunggu event 'storage' yang cuma nyala di tab lain.
    notifyAuthChange();

    setIsMobileMenuOpen(false);
    setIsProfileDropdownOpen(false);
    router.push('/login');
    router.refresh();
  };

  return (
    <nav className='sticky top-0 z-40 w-full bg-[#0c0c0d] border-b border-[#1F1F22] px-4 py-3 md:px-8'>
      <div className='max-w-6xl mx-auto flex items-center justify-between relative h-10'>
        {/* === KIRI: Logo === */}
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

        {/* === TENGAH: Kotak Pencarian + Dropdown Hasil (Desktop) === */}
        <div className='absolute left-1/2 -translate-x-1/2 w-full max-w-[280px] md:max-w-md hidden sm:block z-10'>
          <div className='relative w-full'>
            <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500' />
            <input
              type='text'
              placeholder='Search'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='w-full bg-[#161619] border border-[#27272A] rounded-full pl-10 pr-4 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#7F51F9] transition-colors'
            />

            {showDropdown && (
              <div className='absolute top-full left-0 mt-2 w-full bg-[#0c0c0d] border border-[#1F1F22] rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in'>
                <div className='max-h-[19rem] overflow-y-auto'>
                  {isSearching ? (
                    <div className='py-10 text-center text-sm text-zinc-500'>
                      Searching...
                    </div>
                  ) : results.length > 0 ? (
                    results.map((user) => (
                      <SearchResultRow
                        key={user.id ?? user.username}
                        user={user}
                        onNavigate={closeSearch}
                      />
                    ))
                  ) : (
                    <SearchEmptyState />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* === KANAN: Desktop === */}
        <div className='hidden sm:flex items-center gap-3 shrink-0 ml-auto z-20 relative'>
          {isLoggedIn ? (
            <div className='relative'>
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className='flex items-center gap-2 hover:bg-zinc-900 py-1.5 px-3 rounded-full transition-colors border border-transparent hover:border-[#27272A] focus:outline-none'
              >
                <div className='w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 overflow-hidden'>
                  {userAvatar && !avatarError ? (
                    <img
                      src={userAvatar}
                      alt='Profile'
                      className='w-full h-full object-cover'
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <UserIcon className='w-4 h-4 text-zinc-400' />
                  )}
                </div>
                <span className='text-sm font-semibold text-white'>
                  {userName}
                </span>
              </button>

              {isProfileDropdownOpen && (
                <div className='absolute right-0 top-full mt-2 w-56 bg-[#0c0c0d] border border-[#1F1F22] rounded-xl shadow-2xl flex flex-col z-50 animate-fade-in'>
                  <div className='px-4 py-3 flex flex-col'>
                    <span className='text-sm font-semibold text-white truncate'>
                      {userName}
                    </span>
                    <span className='text-xs text-zinc-500 truncate'>
                      @{userHandle}
                    </span>
                  </div>
                  <div className='border-t border-[#1F1F22]'></div>
                  <Link
                    href='/profile'
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className='flex items-center gap-3 px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors'
                  >
                    <UserIcon className='w-4 h-4' /> Profile
                  </Link>
                  <div className='border-t border-[#1F1F22]'></div>
                  <button
                    onClick={handleLogout}
                    className='flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:text-red-400 hover:bg-red-500/10 transition-colors rounded-b-xl text-left w-full focus:outline-none'
                  >
                    <LogOut className='w-4 h-4' /> Logout
                  </button>
                </div>
              )}
            </div>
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

        {/* === KANAN: Mobile Icons === */}
        <div className='flex sm:hidden items-center gap-4 ml-auto'>
          <button
            onClick={() => setIsMobileSearchOpen(true)}
            className='text-zinc-300 hover:text-white focus:outline-none'
          >
            <Search className='w-5 h-5' />
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className='text-zinc-300 hover:text-white focus:outline-none transition-transform'
          >
            {isLoggedIn ? (
              <div
                className={`w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border transition-colors overflow-hidden ${isMobileMenuOpen ? 'border-white' : 'border-zinc-700 hover:border-zinc-500'}`}
              >
                {userAvatar && !avatarError ? (
                  <img
                    src={userAvatar}
                    alt='Profile'
                    className='w-full h-full object-cover'
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <UserIcon className='w-4 h-4 text-zinc-400' />
                )}
              </div>
            ) : isMobileMenuOpen ? (
              <X className='w-6 h-6' />
            ) : (
              <Menu className='w-6 h-6' />
            )}
          </button>
        </div>
      </div>

      {/* === MOBILE: Search Full Screen Overlay === */}
      {isMobileSearchOpen && (
        <div className='fixed inset-0 bg-[#0c0c0d] z-50 flex flex-col animate-fade-in'>
          <div className='flex items-center px-4 py-3 border-b border-[#1F1F22] shrink-0'>
            <div className='relative flex-1 flex items-center'>
              <Search className='absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500' />
              <input
                type='text'
                placeholder='Search'
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='w-full bg-[#161619] border border-[#27272A] rounded-full pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#7F51F9]'
              />
            </div>
            <button
              onClick={closeSearch}
              className='ml-3 text-zinc-400 hover:text-white p-1 focus:outline-none'
            >
              <X className='w-5 h-5' />
            </button>
          </div>

          <div className='flex-1 overflow-y-auto'>
            {showDropdown &&
              (isSearching ? (
                <div className='py-10 text-center text-sm text-zinc-500'>
                  Searching...
                </div>
              ) : results.length > 0 ? (
                results.map((user) => (
                  <SearchResultRow
                    key={user.id ?? user.username}
                    user={user}
                    onNavigate={closeSearch}
                  />
                ))
              ) : (
                <SearchEmptyState />
              ))}
          </div>
        </div>
      )}

      {/* === MOBILE: Dropdown Menu (Profile/Login) === */}
      {isMobileMenuOpen && (
        <>
          {isLoggedIn ? (
            <div className='absolute top-full right-4 mt-2 w-56 bg-[#0c0c0d] border border-[#1F1F22] rounded-xl shadow-2xl flex sm:hidden flex-col z-50 animate-fade-in'>
              <div className='px-4 py-3 flex flex-col'>
                <span className='text-sm font-semibold text-white truncate'>
                  {userName}
                </span>
                <span className='text-xs text-zinc-500 truncate'>
                  @{userHandle}
                </span>
              </div>
              <div className='border-t border-[#1F1F22]'></div>
              <Link
                href='/profile'
                onClick={() => setIsMobileMenuOpen(false)}
                className='flex items-center gap-3 px-4 py-3 text-sm text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors'
              >
                <UserIcon className='w-4 h-4' /> Profile
              </Link>
              <div className='border-t border-[#1F1F22]'></div>
              <button
                onClick={handleLogout}
                className='flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:text-red-400 hover:bg-red-500/10 transition-colors rounded-b-xl text-left w-full focus:outline-none'
              >
                <LogOut className='w-4 h-4' /> Logout
              </button>
            </div>
          ) : (
            <div className='absolute top-full left-0 w-full bg-[#0c0c0d] border-b border-[#1F1F22] p-4 flex sm:hidden flex-row justify-center gap-3 shadow-xl z-30 animate-fade-in'>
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
            </div>
          )}
        </>
      )}
    </nav>
  );
}
