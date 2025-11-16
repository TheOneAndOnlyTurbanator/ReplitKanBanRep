import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { Auth } from '../../services/auth/auth';
import { Router } from '@angular/router';

export interface RegisterState {
  isLoading: boolean;
  error: string | null;
}

const initialState: RegisterState = {
  isLoading: false,
  error: null,
};

export const RegisterStore = signalStore(
  { providedIn: 'platform' },
  withState(initialState),
  withMethods((store, auth = inject(Auth), router = inject(Router)) => ({
    setLoading(isLoading: boolean) {
      patchState(store, { isLoading });
    },
    setError(error: string | null) {
      patchState(store, { error });
    },
    register(firstName: string, lastName: string, email: string, password: string) {
      patchState(store, { isLoading: true, error: null });

      return auth.signUp(firstName, lastName, email, password).subscribe({
        next: () => {
          patchState(store, { isLoading: false });
          router.navigate(['/dashboard']);
        },
        error: (err) => {
          patchState(store, {
            isLoading: false,
            error: err.message || 'Registration failed',
          });
        },
      });
    },
  }))
);
