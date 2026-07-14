'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { isAxiosError } from 'axios';
import { registerSchema } from '@/lib/validations/auth';
import { authApi } from '@/services/api/authApi';

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      setIsLoading(true);

      // Panggil API Register
      await authApi.register({
        name: data.name,
        username: data.username,
        email: data.email,
        phone: data.phone,
        password: data.password,
        // Baris passwordConfirmation dihapus dari sini karena API tidak membutuhkannya
      });

      // --- SIMPAN CACHE AWAL BERDASARKAN EMAIL ---
      // Ini memastikan saat user login pertama kali, nomor HP sudah siap diambil
      const initialCache = { phone: data.phone, avatar: '', bio: '' };
      localStorage.setItem(
        'profileCache_' + data.email,
        JSON.stringify(initialCache)
      );
      // ------------------------------------------

      alert('Registration successful! Please login.');
      router.push('/login');
    } catch (error: unknown) {
      const message = isAxiosError<{ message?: string; error?: string }>(error)
        ? error.response?.data?.message ||
          error.response?.data?.error ||
          'Failed to register.'
        : 'Failed to register. Please check your data or try again.';
      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='bg-[#0a0a0b] border border-[#27272A] rounded-3xl p-8 shadow-2xl'>
      <div className='flex flex-col items-center mb-8'>
        <div className='flex items-center gap-2 mb-2 text-white'>
          <svg className='w-8 h-8 fill-current' viewBox='0 0 24 24'>
            <path d='M12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm0 1a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm0-6a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2a.5.5 0 0 1 .5-.5Zm0 17a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2a.5.5 0 0 1 .5-.5ZM4.22 4.22a.5.5 0 0 1 .7 0l1.42 1.42a.5.5 0 1 1-.7.7L4.22 4.92a.5.5 0 0 1 0-.7Zm13.44 13.44a.5.5 0 0 1 .7 0l1.42 1.42a.5.5 0 1 1-.7.7l-1.42-1.42a.5.5 0 0 1 0-.7ZM1.5 12a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5Zm17 0a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5ZM4.22 19.78a.5.5 0 0 1 0-.7l1.42-1.42a.5.5 0 1 1 .7.7l-1.42 1.42a.5.5 0 0 1-.7 0Zm13.44-13.44a.5.5 0 0 1 0-.7l1.42-1.42a.5.5 0 1 1 .7.7l-1.42 1.42a.5.5 0 0 1-.7 0Z' />
          </svg>
          <span className='font-bold text-xl tracking-wide'>Sociality</span>
        </div>
        <h1 className='text-white text-2xl font-bold mt-2'>Register</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
        {/* Name */}
        <div>
          <input
            type='text'
            placeholder='Name'
            {...register('name')}
            className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#7F51F9] outline-none'
          />
          {errors.name && (
            <p className='text-red-500 text-xs mt-1'>{errors.name.message}</p>
          )}
        </div>

        {/* Username */}
        <div>
          <input
            type='text'
            placeholder='Username'
            {...register('username')}
            className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#7F51F9] outline-none'
          />
          {errors.username && (
            <p className='text-red-500 text-xs mt-1'>
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <input
            type='email'
            placeholder='Email'
            {...register('email')}
            className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#7F51F9] outline-none'
          />
          {errors.email && (
            <p className='text-red-500 text-xs mt-1'>{errors.email.message}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <input
            type='text'
            placeholder='Phone Number'
            {...register('phone')}
            className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#7F51F9] outline-none'
          />
          {errors.phone && (
            <p className='text-red-500 text-xs mt-1'>{errors.phone.message}</p>
          )}
        </div>

        {/* Password */}
        <div className='relative'>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder='Password'
            {...register('password')}
            className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 pr-10 text-sm text-white placeholder-zinc-500 focus:border-[#7F51F9] outline-none'
          />
          <button
            type='button'
            onClick={() => setShowPassword(!showPassword)}
            className='absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white'
          >
            {showPassword ? (
              <EyeOff className='w-4 h-4' />
            ) : (
              <Eye className='w-4 h-4' />
            )}
          </button>
          {errors.password && (
            <p className='text-red-500 text-xs mt-1'>
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className='relative'>
          <input
            type={showConfirm ? 'text' : 'password'}
            placeholder='Confirm Password'
            {...register('confirmPassword')}
            className='w-full bg-[#161619] border border-[#27272A] rounded-xl px-4 py-3 pr-10 text-sm text-white placeholder-zinc-500 focus:border-[#7F51F9] outline-none'
          />
          <button
            type='button'
            onClick={() => setShowConfirm(!showConfirm)}
            className='absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white'
          >
            {showConfirm ? (
              <EyeOff className='w-4 h-4' />
            ) : (
              <Eye className='w-4 h-4' />
            )}
          </button>
          {errors.confirmPassword && (
            <p className='text-red-500 text-xs mt-1'>
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type='submit'
          disabled={isLoading}
          className='w-full py-3 mt-4 bg-[#6936F2] hover:bg-[#5225cb] text-white font-semibold rounded-xl transition-all shadow-md shadow-[#6936F2]/20'
        >
          {isLoading ? 'Submitting...' : 'Submit'}
        </button>
      </form>

      <p className='text-center text-sm text-zinc-400 mt-6'>
        Already have an account?{' '}
        <Link
          href='/login'
          className='text-[#7F51F9] hover:underline font-medium'
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
