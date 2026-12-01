import type { User, UserRole } from '@/types';
import { mockUsers } from '@/data/users';
import { sleep, randomId } from '@/utils';

// NOTE: Mock auth stores session in localStorage for demo only.
// This is NOT secure and must never be used with real credentials.
const STORAGE_KEY = 'dc_mock_session';
const TOKEN_KEY = 'dc_auth_token';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
}

const delay = () => sleep(300 + Math.random() * 400);

function findUserByEmail(email: string): User | undefined {
  return mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export const mockAuthService = {
  async login({ email }: LoginCredentials): Promise<User> {
    await delay();
    const user = findUserByEmail(email);
    if (!user) throw new Error('No account found with this email. Use a demo account.');
    const token = `mock.${randomId('tok')}`;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  async register(payload: RegisterPayload): Promise<User> {
    await delay();
    if (findUserByEmail(payload.email)) {
      throw new Error('An account with this email already exists.');
    }
    const user: User = {
      id: randomId('u'),
      name: payload.name,
      email: payload.email,
      role: payload.role,
      phone: payload.phone,
      approved: payload.role === 'responder' ? false : true,
      availability: payload.role === 'responder' ? 'off_duty' : undefined,
      createdAt: new Date().toISOString(),
    };
    const token = `mock.${randomId('tok')}`;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    return user;
  },

  async logout(): Promise<void> {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(STORAGE_KEY);
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    await delay();
    if (!findUserByEmail(email)) {
      throw new Error('No account found with this email.');
    }
    return {
      message:
        'Password reset link sent (demo). In production this would email a real reset link.',
    };
  },
};
