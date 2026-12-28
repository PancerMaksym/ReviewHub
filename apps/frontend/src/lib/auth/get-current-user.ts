import 'server-only';

import { cookies } from 'next/headers';
import axios from 'axios';
import {User} from '@review-hub/prisma'


export async function getCurrentUser(): Promise<User|null> {
  const token = (await cookies()).get('access_token');

  if (!token?.value) {
    return null;
  }

  try {
    const { data } = await axios.get(
      'http://localhost:80/auth/me',
      {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      },
    );

    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null;
    }

    throw error;
  }
}
