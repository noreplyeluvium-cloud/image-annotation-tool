import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should successfully login with valid credentials', (done) => {
      const credentials = { username: 'admin', password: 'anypassword' };

      service.login(credentials).subscribe({
        next: (response) => {
          expect(response).toBeTruthy();
          expect(response.user).toBeTruthy();
          expect(response.user.username).toBe('admin');
          expect(response.token).toBeTruthy();
          expect(localStorage.getItem('currentUser')).toBeTruthy();
          expect(localStorage.getItem('authToken')).toBeTruthy();
          done();
        },
        error: () => fail('Login should succeed')
      });
    });

    it('should fail login with invalid username', (done) => {
      const credentials = { username: 'invaliduser', password: 'anypassword' };

      service.login(credentials).subscribe({
        next: () => fail('Login should fail'),
        error: (error) => {
          expect(error).toBeTruthy();
          expect(error.message).toContain('Invalid username or password');
          done();
        }
      });
    });

    it('should store user data in localStorage on successful login', (done) => {
      const credentials = { username: 'annotator1', password: 'test' };

      service.login(credentials).subscribe({
        next: () => {
          const storedUser = localStorage.getItem('currentUser');
          const storedToken = localStorage.getItem('authToken');

          expect(storedUser).toBeTruthy();
          expect(storedToken).toBeTruthy();

          const parsedUser = JSON.parse(storedUser!);
          expect(parsedUser.username).toBe('annotator1');
          done();
        }
      });
    });

    it('should update currentUser$ observable on login', (done) => {
      const credentials = { username: 'admin', password: 'test' };

      service.currentUser$.subscribe(user => {
        if (user) {
          expect(user.username).toBe('admin');
          expect(user.role).toBe('admin');
          done();
        }
      });

      service.login(credentials).subscribe();
    });
  });

  describe('logout', () => {
    it('should clear localStorage on logout', (done) => {
      const credentials = { username: 'admin', password: 'test' };

      service.login(credentials).subscribe(() => {
        expect(localStorage.getItem('currentUser')).toBeTruthy();
        expect(localStorage.getItem('authToken')).toBeTruthy();

        service.logout();

        expect(localStorage.getItem('currentUser')).toBeNull();
        expect(localStorage.getItem('authToken')).toBeNull();
        done();
      });
    });

    it('should set currentUser$ to null on logout', (done) => {
      const credentials = { username: 'admin', password: 'test' };

      service.login(credentials).subscribe(() => {
        service.logout();

        service.currentUser$.subscribe(user => {
          expect(user).toBeNull();
          done();
        });
      });
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when not logged in', () => {
      expect(service.isAuthenticated()).toBeFalse();
    });

    it('should return true when logged in', (done) => {
      const credentials = { username: 'admin', password: 'test' };

      service.login(credentials).subscribe(() => {
        expect(service.isAuthenticated()).toBeTrue();
        done();
      });
    });

    it('should return false after logout', (done) => {
      const credentials = { username: 'admin', password: 'test' };

      service.login(credentials).subscribe(() => {
        expect(service.isAuthenticated()).toBeTrue();
        service.logout();
        expect(service.isAuthenticated()).toBeFalse();
        done();
      });
    });
  });

  describe('currentUserValue', () => {
    it('should return null when not logged in', () => {
      expect(service.currentUserValue).toBeNull();
    });

    it('should return current user when logged in', (done) => {
      const credentials = { username: 'annotator1', password: 'test' };

      service.login(credentials).subscribe(() => {
        const user = service.currentUserValue;
        expect(user).toBeTruthy();
        expect(user?.username).toBe('annotator1');
        expect(user?.role).toBe('annotator');
        done();
      });
    });
  });

  describe('mock users', () => {
    it('should have admin user', (done) => {
      service.login({ username: 'admin', password: 'any' }).subscribe({
        next: (response) => {
          expect(response.user.role).toBe('admin');
          done();
        }
      });
    });

    it('should have annotator users', (done) => {
      service.login({ username: 'annotator1', password: 'any' }).subscribe({
        next: (response) => {
          expect(response.user.role).toBe('annotator');
          done();
        }
      });
    });
  });
});
