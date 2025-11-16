import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

interface User {
  id: string;
  email: string;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'auth_user';
  private readonly API_URL = environment.apiUrl;

  private authTokenSubject = new BehaviorSubject<string | null>(this.getStoredToken());
  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());

  public authToken$ = this.authTokenSubject.asObservable();
  public currentUser$ = this.currentUserSubject.asObservable();
  public isAuthenticated = signal(!!this.getStoredToken());

  constructor(private http: HttpClient, private router: Router) {}

  signUp(
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.API_URL}/auth/register`, {
        email,
        password,
        name,
      })
      .pipe(
        tap((response) => {
          this.setAuthData(response.token, response.user);
        }),
        catchError((error) => {
          return throwError(() => new Error(error.error?.message || 'Registration failed'));
        })
      );
  }

  signIn(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.API_URL}/auth/login`, {
        email,
        password,
      })
      .pipe(
        tap((response) => {
          this.setAuthData(response.token, response.user);
        }),
        catchError((error) => {
          return throwError(() => new Error(error.error?.message || 'Invalid email or password'));
        })
      );
  }

  signOut(): void {
    this.clearAuthData();
    this.router.navigate(['/login']);
  }

  private setAuthData(token: string, user: User): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    this.authTokenSubject.next(token);
    this.currentUserSubject.next(user);
    this.isAuthenticated.set(true);
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.authTokenSubject.next(null);
    this.currentUserSubject.next(null);
    this.isAuthenticated.set(false);
  }

  private getStoredToken(): string | null {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  private getStoredUser(): User | null {
    if (typeof localStorage !== 'undefined') {
      const userData = localStorage.getItem(this.USER_KEY);
      return userData ? JSON.parse(userData) : null;
    }
    return null;
  }

  getToken(): string | null {
    return this.authTokenSubject.value;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}
