import { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import ProfilePage from '../../components/profile';
import { getCurrentUser } from '@/lib/auth/get-current-user';

export async function generateMetadata(
): Promise<Metadata> {
  const user = await getCurrentUser();

  if (!user) redirect('/login');

  return {
    title: user.name,
    description: 'your prifile',
  };
}

export default function AccountPage() {
  return (
    <section>
      <Suspense fallback={<p>Loading...</p>}>
        <ProfilePage />
      </Suspense>
    </section>
  );
}
