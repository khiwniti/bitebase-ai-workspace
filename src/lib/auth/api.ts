import { AuthResponse, AuthError, LoginCredentials, RegisterData, User, AuthTokens } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

class AuthAPI {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}/api/auth${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const tokens = this.getStoredTokens();
    if (tokens?.accessToken && !endpoint.includes('/login') && !endpoint.includes('/register')) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${tokens.accessToken}`,
      };
    }

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        success: false,
        error: 'Network error',
        code: 'NETWORK_ERROR'
      }));
      throw new Error(JSON.stringify(errorData));
    }

    return response.json();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await this.request<AuthResponse>('/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });

      if (response.success) {
        this.storeTokens(response.data.tokens);
      }

      return response;
    } catch (error) {
      const errorData = JSON.parse(error.message) as AuthError;
      throw errorData;
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await this.request<AuthResponse>('/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (response.success) {
        this.storeTokens(response.data.tokens);
      }

      return response;
    } catch (error) {
      const errorData = JSON.parse(error.message) as AuthError;
      throw errorData;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.request('/logout', {
        method: 'POST',
      });
    } catch (error) {
      // Continue with logout even if request fails
      console.warn('Logout request failed:', error);
    } finally {
      this.clearTokens();
    }
  }

  async refreshTokens(): Promise<AuthTokens> {
    const tokens = this.getStoredTokens();
    if (!tokens?.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await this.request<{ success: boolean; data: { tokens: AuthTokens } }>('/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      });

      if (response.success) {
        this.storeTokens(response.data.tokens);
        return response.data.tokens;
      }

      throw new Error('Token refresh failed');
    } catch (error) {
      this.clearTokens();
      throw error;
    }
  }

  async getCurrentUser(): Promise<User> {
    try {
      const response = await this.request<{ success: boolean; data: { user: User } }>('/me');
      return response.data.user;
    } catch (error) {
      const errorData = JSON.parse(error.message) as AuthError;
      if (errorData.code === 'NOT_AUTHENTICATED') {
        this.clearTokens();
      }
      throw errorData;
    }
  }

  async validateToken(): Promise<boolean> {
    try {
      const response = await this.request<{ success: boolean }>('/validate');
      return response.success;
    } catch (error) {
      return false;
    }
  }

  private storeTokens(tokens: AuthTokens): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_tokens', JSON.stringify(tokens));
    }
  }

  private getStoredTokens(): AuthTokens | null {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('auth_tokens');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          this.clearTokens();
        }
      }
    }
    return null;
  }

  private clearTokens(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_tokens');
    }
  }

  getTokens(): AuthTokens | null {
    return this.getStoredTokens();
  }

  isTokenExpired(token?: string): boolean {
    const tokens = token ? { accessToken: token } as AuthTokens : this.getStoredTokens();
    if (!tokens) return true;

    try {
      // Simple JWT decode without verification (client-side only for expiry check)
      const payload = JSON.parse(atob(tokens.accessToken.split('.')[1]));
      const now = Date.now() / 1000;
      return payload.exp < now;
    } catch {
      return true;
    }
  }
}

export const authAPI = new AuthAPI();