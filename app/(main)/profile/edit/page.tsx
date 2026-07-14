'use client';

import Image from 'next/image';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User as UserIcon, XCircle, X } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import { notifyAuthChange } from '@/hooks/useAuth';
// Pastikan Anda mengimpor authApi atau userApi Anda di sini
import { authApi } from '@/services/api/authApi';

export default function EditProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    bio: '',
  });

  const [avatarPreview, setAvatarPreview] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [errorToast, setErrorToast] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setFormData({
        name: localStorage.getItem('userName') || '',
        username: localStorage.getItem('userHandle') || '',
        email: localStorage.getItem('userEmail') || '',
        phone: localStorage.getItem('userPhone') || '',
        bio: localStorage.getItem('userBio') || '',
      });
      setAvatarPreview(localStorage.getItem('userAvatar') || '');
    }, 0);
    return () => clearTimeout(timer);
  }, []);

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
      await authApi.updateProfile({
        name: formData.name,
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        bio: formData.bio,
      });

      // =====================================================================
      // 2. JIKA API SUKSES, BARU SIMPAN KE LOCAL STORAGE
      // =====================================================================
      localStorage.setItem('userName', formData.name);
      localStorage.setItem('userHandle', formData.username);
      localStorage.setItem('userEmail', formData.email);
      localStorage.setItem('userPhone', formData.phone);
      localStorage.setItem('userBio', formData.bio);

      if (avatarPreview) {
        localStorage.setItem('userAvatar', avatarPreview);
      }

      const safeEmail = formData.email.toLowerCase();
      const profileCache = {
        phone: formData.phone,
        avatar: avatarPreview || localStorage.getItem('userAvatar') || '',
        bio: formData.bio,
      };
      localStorage.setItem(
        'profileCache_' + safeEmail,
        JSON.stringify(profileCache)
      );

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
    <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col pb-20 relative'>
      <Navbar />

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

        <form
          onSubmit={handleSave}
          className='flex flex-col md:flex-row gap-10'
        >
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
                className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#7F51F9]'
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
      </main>
    </div>
  );
}
