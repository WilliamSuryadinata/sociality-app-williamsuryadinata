'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { isAxiosError } from 'axios';
import { loginSchema } from '@/lib/validations/auth';
import { authApi } from '@/services/api/authApi';
import { notifyAuthChange } from '@/hooks/useAuth';

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      setIsLoading(true);
      const response = await authApi.login({
        email: data.email,
        password: data.password,
      });

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userName', response.data.user.name);
      localStorage.setItem('userHandle', response.data.user.username);

      const userEmail = response.data.user?.email || data.email;
      localStorage.setItem('userEmail', userEmail);

      // --- MEMBACA CACHE DENGAN HURUF KECIL ---
      const safeEmail = userEmail.toLowerCase();
      const cachedProfileString = localStorage.getItem(
        'profileCache_' + safeEmail
      );

      let cachedPhone = '';
      let cachedAvatar = '';
      let cachedBio = '';

      if (cachedProfileString) {
        const cachedData = JSON.parse(cachedProfileString);
        cachedPhone = cachedData.phone || '';
        cachedAvatar = cachedData.avatar || '';
        cachedBio = cachedData.bio || '';
      }
      // ---------------------------------------

      localStorage.setItem(
        'userPhone',
        response.data.user?.phone || cachedPhone
      );
      localStorage.setItem('userAvatar', cachedAvatar);
      localStorage.setItem('userBio', cachedBio);

      notifyAuthChange();
      router.push('/feed');
    } catch (error: unknown) {
      const message = isAxiosError<{ message?: string; error?: string }>(error)
        ? error.response?.data?.message ||
          error.response?.data?.error ||
          'Invalid email or password!'
        : 'Invalid email or password!';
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
        <h1 className='text-white text-2xl font-bold mt-2'>Welcome Back</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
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

        <button
          type='submit'
          disabled={isLoading}
          className='w-full py-3 mt-4 bg-[#6936F2] hover:bg-[#5225cb] text-white font-semibold rounded-xl transition-all shadow-md shadow-[#6936F2]/20'
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className='text-center text-sm text-zinc-400 mt-6'>
        Don`t have an account?{' '}
        <Link
          href='/register'
          className='text-[#7F51F9] hover:underline font-medium'
        >
          Register
        </Link>
      </p>
    </div>
  );
}
