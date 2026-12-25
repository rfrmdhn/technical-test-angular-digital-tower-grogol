import { Injectable, computed, signal } from '@angular/core';

export interface AuthUser {
  username: string;
  displayName: string;
  role: string;
}

const AUTH_STORAGE_KEY = 'dtg_auth_user';

export const HARDCODED_CREDENTIALS = {
  username: 'admin',
  password: 'Admin123!',
} as const;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _currentUser = signal<AuthUser | null>(this.restoreSession());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  login(username: string, password: string): boolean {
    const normalizedUsername = username.trim();

    if (
      normalizedUsername === HARDCODED_CREDENTIALS.username &&
      password === HARDCODED_CREDENTIALS.password
    ) {
      const user: AuthUser = {
        username: normalizedUsername,
        displayName: 'HR Administrator',
        role: 'Backoffice Admin',
      };
      this._currentUser.set(user);
      this.persistSession(user);
      return true;
    }

    return false;
  }

  logout(): void {
    this._currentUser.set(null);
    this.clearSession();
  }

  private restoreSession(): AuthUser | null {
    try {
      const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<AuthUser>;
      if (parsed && typeof parsed.username === 'string' && parsed.username.length > 0) {
        return {
          username: parsed.username,
          displayName: parsed.displayName ?? 'HR Administrator',
          role: parsed.role ?? 'Backoffice Admin',
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  private persistSession(user: AuthUser): void {
    try {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  private clearSession(): void {
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
}
