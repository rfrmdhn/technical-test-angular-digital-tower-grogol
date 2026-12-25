import { TestBed } from '@angular/core/testing';
import { AuthService, HARDCODED_CREDENTIALS } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('should start unauthenticated when session storage is empty', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });

  it('should reject invalid credentials', () => {
    const result = service.login('wronguser', 'wrongpass');
    expect(result).toBe(false);
    expect(service.isAuthenticated()).toBe(false);
  });

  it('should authenticate with valid hardcoded credentials and clear on logout', () => {
    const result = service.login(
      HARDCODED_CREDENTIALS.username,
      HARDCODED_CREDENTIALS.password
    );
    expect(result).toBe(true);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.currentUser()?.username).toBe(HARDCODED_CREDENTIALS.username);

    service.logout();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });
});
