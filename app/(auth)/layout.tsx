import React from 'react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='relative min-h-screen w-full overflow-hidden bg-black flex items-center justify-center px-4 py-10'>
      {/* Purple glow, memudar dari bawah - meniru referensi Figma */}
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 blur-3xl bg-[radial-gradient(ellipse_120%_80%_at_50%_100%,rgba(124,58,237,0.8)_0%,rgba(124,58,237,0.35)_45%,transparent_85%)]'
      />

      {/* Card auth (Login / Register) - lebar dibatasi supaya gak melebar penuh */}
      <div className='relative z-10 w-full max-w-md'>{children}</div>
    </div>
  );
}
