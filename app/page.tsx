import { redirect } from 'next/navigation';

export default function Home() {
  // Langsung alihkan pengguna yang membuka web ke halaman feed
  redirect('/feed');
}
