import { apiRequest } from './Api';

export interface Account {
  id: number;
  email: string;
}

interface AuthResponse {
  account: Account;
}

export class AuthService {
  static async current(): Promise<Account | null> {
    const response = await apiRequest<{ account: Account | null }>('/api/auth/me');
    return response.account;
  }

  static async register(email: string, password: string): Promise<Account> {
    const response = await apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response.account;
  }

  static async login(email: string, password: string): Promise<Account> {
    const response = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response.account;
  }

  static async logout(): Promise<void> {
    await apiRequest<{ message: string }>('/api/auth/logout', { method: 'POST' });
  }
}
