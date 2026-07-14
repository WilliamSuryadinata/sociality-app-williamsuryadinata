'use client';

import Image from 'next/image';
import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, User as UserIcon, XCircle, X } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import { notifyAuthChange } from '@/hooks/useAuth';
import { authApi } from '@/services/api/authApi';

interface MeProfile {
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
  bio?: string;
  avatarUrl?: string | null;
}

export default function EditProfilePage() {
  const router = useRouter();

  // Ambil data profil ASLI dari server - bukan dari localStorage, soalnya
  // localStorage cuma keisi field ini SETELAH pernah nge-save Edit Profile
  // minimal sekali. Buat akun baru yang belum pernah nyentuh halaman ini,
  // localStorage-nya kosong sama sekali.
  const { data: meData, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['me'],
    queryFn: () => authApi.getMe(),
  });

  return (
    <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col pb-20 relative'>
      <Navbar />

      <main className='flex-1 w-full max-w-3xl mx-auto px-4 pt-6 md:pt-10'>
        <div className='flex items-center gap-4 mb-8'>
          <button
            onClick={() => router.push('/profile')}
            className='p-2 hover:bg-zinc-900 rounded-full transition-colors'
          >
            <ArrowLeft className='w-6 h-6' />
          </button>
          <h1 className='text-xl font-bold'>Edit Profile</h1>
        </div>

        {isLoadingProfile ? (
          <div className='w-full py-20 flex items-center justify-center text-zinc-500 text-sm'>
            Loading your profile...
          </div>
        ) : (
          // Komponen form baru di-mount SETELAH data server ada - jadi
          // lazy initializer di useState-nya bisa langsung baca profile
          // asli tanpa perlu effect buat "nyusul" nyinkronin state.
          <EditProfileForm
            profile={meData?.data?.profile ?? meData?.data ?? {}}
          />
        )}
      </main>
    </div>
  );
}

function EditProfileForm({ profile }: { profile: MeProfile }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorToast, setErrorToast] = useState('');

  const [formData, setFormData] = useState({
    name: profile.name || '',
    username: profile.username || '',
    email: profile.email || '',
    phone: profile.phone || '',
    bio: profile.bio || '',
  });

  const [avatarPreview, setAvatarPreview] = useState(
    () => profile.avatarUrl || localStorage.getItem('userAvatar') || ''
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (selectedFile) {
      const maxSizeInBytes = 5 * 1024 * 1024; // 5 MB
      if (selectedFile.size > maxSizeInBytes) {
        setErrorToast('Image size cannot exceed 5 MB!');
        setTimeout(() => setErrorToast(''), 4000);
        setIsLoading(false);
        return;
      }
    }

    try {
      // Kirim sebagai multipart/form-data, sesuai schema PATCH /api/me:
      // name, username, phone, bio (string) + avatar (file binary, opsional)
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('username', formData.username);
      payload.append('phone', formData.phone);
      payload.append('bio', formData.bio);
      // Catatan: 'email' TIDAK ada di schema PATCH /api/me, jadi tidak dikirim.
      if (selectedFile) {
        payload.append('avatar', selectedFile);
      }

      const response = await authApi.updateProfile(payload);

      // Ambil avatarUrl ASLI dari response server (kalau ada) - itu URL
      // permanen hasil upload (mis. Cloudinary), bukan base64 lokal lagi.
      const realAvatarUrl: string | undefined =
        response?.data?.profile?.avatarUrl || response?.data?.avatarUrl;

      localStorage.setItem('userName', formData.name);
      localStorage.setItem('userHandle', formData.username);
      localStorage.setItem('userEmail', formData.email);
      localStorage.setItem('userPhone', formData.phone);
      localStorage.setItem('userBio', formData.bio);

      if (realAvatarUrl) {
        localStorage.setItem('userAvatar', realAvatarUrl);
      } else if (avatarPreview) {
        // Fallback kalau server belum sempat balikin avatarUrl di response ini
        localStorage.setItem('userAvatar', avatarPreview);
      }

      // Paksa semua komponen yang pakai data /api/me (Navbar, ProfilePage, dll)
      // buat fetch ulang, biar avatar barunya langsung kepakai di mana-mana.
      queryClient.invalidateQueries({ queryKey: ['me'] });
      notifyAuthChange();

      router.push('/profile?updated=true');
    } catch {
      setErrorToast('Failed to update profile. Please try again.');
      setTimeout(() => setErrorToast(''), 4000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {errorToast && (
        <div className='fixed top-20 right-4 z-50 animate-fade-in flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-3 rounded-xl shadow-lg backdrop-blur-md'>
          <XCircle className='w-5 h-5' />
          <span className='text-sm font-medium'>{errorToast}</span>
          <button
            onClick={() => setErrorToast('')}
            className='ml-2 hover:bg-red-500/20 p-1 rounded-lg transition-colors'
          >
            <X className='w-4 h-4' />
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className='flex flex-col md:flex-row gap-10'>
        <div className='flex flex-col items-center shrink-0'>
          <div className='w-28 h-28 rounded-full bg-zinc-800 border border-[#27272A] flex items-center justify-center overflow-hidden relative group'>
            {avatarPreview ? (
              <Image
                src={avatarPreview}
                alt='Preview'
                fill
                className='object-cover'
                unoptimized
              />
            ) : (
              <UserIcon className='w-10 h-10 text-zinc-500' />
            )}
            <div className='absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity'></div>
          </div>

          <input
            type='file'
            accept='image/*'
            className='hidden'
            ref={fileInputRef}
            onChange={handlePhotoChange}
          />
          <button
            type='button'
            onClick={() => fileInputRef.current?.click()}
            className='text-[#7F51F9] hover:text-[#683cd2] text-sm font-semibold mt-4 transition-colors'
          >
            Change Photo
          </button>
        </div>

        <div className='flex-1 flex flex-col gap-5 w-full'>
          <div className='flex flex-col gap-1.5'>
            <label className='text-sm text-zinc-400 font-medium'>Name</label>
            <input
              type='text'
              name='name'
              value={formData.name}
              onChange={handleChange}
              className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#7F51F9]'
            />
          </div>

          <div className='flex flex-col gap-1.5'>
            <label className='text-sm text-zinc-400 font-medium'>
              Username
            </label>
            <input
              type='text'
              name='username'
              value={formData.username}
              onChange={handleChange}
              className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#7F51F9]'
            />
          </div>

          <div className='flex flex-col gap-1.5'>
            <label className='text-sm text-zinc-400 font-medium'>Email</label>
            <input
              type='email'
              name='email'
              value={formData.email}
              onChange={handleChange}
              disabled
              title="Email can't be changed here"
              className='w-full bg-[#161619]/50 border border-[#27272A] rounded-xl px-4 py-3 text-sm text-zinc-500 cursor-not-allowed'
            />
          </div>

          <div className='flex flex-col gap-1.5'>
            <label className='text-sm text-zinc-400 font-medium'>
              Number Phone
            </label>
            <input
              type='text'
              name='phone'
              value={formData.phone}
              onChange={handleChange}
              className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#7F51F9]'
            />
          </div>

          <div className='flex flex-col gap-1.5'>
            <label className='text-sm text-zinc-400 font-medium'>Bio</label>
            <textarea
              name='bio'
              rows={4}
              placeholder='Tell the world about yourself...'
              value={formData.bio}
              onChange={handleChange}
              className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#7F51F9] resize-none'
            />
          </div>

          <button
            type='submit'
            disabled={isLoading}
            className='mt-4 w-full py-3.5 bg-[#6936F2] hover:bg-[#5225cb] text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-[#6936F2]/20'
          >
            {isLoading ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </>
  );
}
