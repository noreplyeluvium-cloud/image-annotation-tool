import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { User, LoginRequest, LoginResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  // Mock users for demonstration
  private mockUsers: User[] = [
    {
      id: '1',
      username: 'admin',
      email: 'admin@example.com',
      role: 'admin',
      createdAt: new Date()
    },
    {
      id: '2',
      username: 'annotator1',
      email: 'annotator1@example.com',
      role: 'annotator',
      createdAt: new Date()
    },
    {
      id: '3',
      username: 'annotator2',
      email: 'annotator2@example.com',
      role: 'annotator',
      createdAt: new Date()
    }
  ];

  constructor() {
    let parsedUser: User | null = null;
    const storedUser = localStorage.getItem('currentUser');

    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser);
      } catch (error) {
        console.error('Failed to parse stored user data. Clearing corrupted data.', error);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
      }
    }

    this.currentUserSubject = new BehaviorSubject<User | null>(parsedUser);
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    // Mock login - accept any password for demo users
    const user = this.mockUsers.find(u => u.username === credentials.username);

    if (!user) {
      return throwError(() => new Error('Invalid username or password')).pipe(delay(500));
    }

    const response: LoginResponse = {
      user: user,
      token: this.generateMockToken(user.id)
    };

    return of(response).pipe(
      delay(500), // Simulate network delay
      tap(response => {
        try {
          localStorage.setItem('currentUser', JSON.stringify(response.user));
          localStorage.setItem('authToken', response.token);
          this.currentUserSubject.next(response.user);
        } catch (error) {
          console.error('Failed to save user data to localStorage', error);
          throw new Error('Failed to save authentication data');
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.currentUserValue;
  }

  isAdmin(): boolean {
    return this.currentUserValue?.role === 'admin';
  }

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  private generateMockToken(userId: string): string {
    return btoa(`token-${userId}-${Date.now()}`);
  }

  // Get all users (for admin functionality)
  getAllUsers(): Observable<User[]> {
    return of(this.mockUsers).pipe(delay(300));
  }
}
