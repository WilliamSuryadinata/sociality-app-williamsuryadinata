'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  UploadCloud,
  Upload,
  Trash2,
  XCircle,
  CheckCircle,
} from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import { postApi } from '@/services/api/postApi';

export default function AddPostPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorToast, setErrorToast] = useState('');
  const [successToast, setSuccessToast] = useState(false);

  // === HANDLER UNTUK FILE GAMBAR ===
  const handleFile = (file: File) => {
    // Validasi format dan ukuran (Maksimal 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      showError('Image size cannot exceed 5 MB!');
      return;
    }
    if (!file.type.includes('image/')) {
      showError('Please upload a valid PNG or JPG image.');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const removeImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // === DRAG AND DROP HANDLERS ===
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // === SUBMIT & NOTIFIKASI ===
  const showError = (msg: string) => {
    setErrorToast(msg);
    setTimeout(() => setErrorToast(''), 4000);
  };

  const handleShare = async () => {
    // Validasi jika kosong
    if (!selectedFile) {
      showError('Please upload a photo before sharing.');
      return;
    }
    if (!caption.trim()) {
      showError('Caption cannot be empty.');
      return;
    }

    try {
      setIsLoading(true);

      // Siapkan data untuk dikirim ke API
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('caption', caption);

      await postApi.createPost(formData);

      // Munculkan notifikasi sukses hijau
      setSuccessToast(true);

      // Tunggu 2 detik agar user bisa melihat notifikasi, lalu arahkan ke Feed
      setTimeout(() => {
        router.push('/feed');
        router.refresh();
      }, 2000);
    } catch (err) {
      console.error(err);
      showError('Failed to share post. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-[#0B0B0C] text-white flex flex-col relative'>
      <Navbar />

      {/* --- NOTIFIKASI ERROR (MERAH) --- */}
      {errorToast && (
        <div className='fixed top-24 right-4 z-50 animate-fade-in flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-3 rounded-xl shadow-lg backdrop-blur-md'>
          <XCircle className='w-5 h-5' />
          <span className='text-sm font-medium'>{errorToast}</span>
        </div>
      )}

      {/* --- NOTIFIKASI SUKSES (HIJAU) --- */}
      {successToast && (
        <div className='fixed top-24 right-4 z-50 animate-fade-in flex items-center gap-3 bg-[#10B981] text-white px-5 py-3 rounded-xl shadow-lg shadow-emerald-900/50'>
          <span className='text-sm font-semibold'>Success Post</span>
          <CheckCircle className='w-5 h-5 ml-2' />
        </div>
      )}

      <main className='flex-1 w-full max-w-xl mx-auto px-4 pt-8 pb-12'>
        {/* Header Back & Title */}
        <div className='flex items-center gap-3 mb-8'>
          <button
            onClick={() => router.back()}
            className='p-2 -ml-2 hover:bg-zinc-900 rounded-full transition-colors'
          >
            <ArrowLeft className='w-6 h-6' />
          </button>
          <h1 className='text-xl font-bold'>Add Post</h1>
        </div>

        {/* Section: Photo */}
        <div className='mb-6'>
          <label className='block text-sm font-bold text-white mb-3'>
            Photo
          </label>

          <input
            type='file'
            accept='image/png, image/jpeg, image/jpg, image/webp'
            className='hidden'
            ref={fileInputRef}
            onChange={onFileChange}
          />

          {!previewUrl ? (
            /* KONDISI 1: Belum Ada Gambar (Upload Box Dashed) */
            <div
              onDragOver={onDragOver}
              onDrop={onDrop}
              className='w-full aspect-square md:aspect-4/3 rounded-2xl border-2 border-dashed border-[#27272A] bg-[#121214] flex flex-col items-center justify-center gap-4 transition-colors hover:bg-[#161619]'
            >
              <div className='w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center'>
                <UploadCloud className='w-6 h-6 text-zinc-400' />
              </div>
              <div className='text-center'>
                <p className='text-sm text-zinc-400 mb-1'>
                  <button
                    type='button'
                    onClick={() => fileInputRef.current?.click()}
                    className='text-[#7F51F9] font-semibold hover:underline'
                  >
                    Click to upload
                  </button>{' '}
                  or drag and drop
                </p>
                <p className='text-xs text-zinc-600'>PNG or JPG (max. 5mb)</p>
              </div>
            </div>
          ) : (
            /* KONDISI 2: Gambar Sudah Diupload (Preview & Tombol) */
            <div className='w-full bg-[#121214] border border-[#27272A] rounded-2xl p-4 flex flex-col items-center'>
              <div className='w-full aspect-square md:aspect-4/3 rounded-xl overflow-hidden bg-black mb-4 relative'>
                <Image
                  src={previewUrl}
                  alt='Preview'
                  className='object-cover'
                  fill
                  sizes='100vw'
                  unoptimized
                />
              </div>

              <div className='flex items-center gap-4'>
                <button
                  type='button'
                  onClick={() => fileInputRef.current?.click()}
                  className='flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-sm font-medium transition-colors'
                >
                  <Upload className='w-4 h-4' /> Change Image
                </button>
                <button
                  type='button'
                  onClick={removeImage}
                  className='flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg text-sm font-medium transition-colors'
                >
                  <Trash2 className='w-4 h-4' /> Delete Image
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Section: Caption */}
        <div className='mb-8'>
          <label className='block text-sm font-bold text-white mb-3'>
            Caption
          </label>
          <textarea
            rows={5}
            placeholder='Create your caption'
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className='w-full bg-[#121214] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#7F51F9] resize-none'
          />
        </div>

        {/* Tombol Share */}
        <button
          onClick={handleShare}
          disabled={isLoading}
          className='w-full py-3.5 bg-[#6936F2] hover:bg-[#5225cb] text-white text-sm font-bold rounded-full transition-all shadow-lg shadow-[#6936F2]/20 disabled:opacity-70 disabled:cursor-not-allowed'
        >
          {isLoading ? 'Posting...' : 'Share'}
        </button>
      </main>
    </div>
  );
}
