import { computed, inject } from '@angular/core';
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth/auth';

export interface LoginState {
  isLoading: boolean;
  error: string | null;
}

const initialState: LoginState = {
  isLoading: false,
  error: null,
};

export const LoginStore = signalStore(
  { providedIn: 'platform' },
  withState(initialState),
  withComputed((store) => ({
    canSubmit: computed(() => !store.isLoading()),
  })),
  withMethods((store, auth = inject(Auth), router = inject(Router)) => ({
    setLoading(isLoading: boolean) {
      patchState(store, { isLoading });
    },
    setError(error: string | null) {
      patchState(store, { error });
    },
    login(email: string, password: string) {
      patchState(store, { isLoading: true, error: null });

      return auth.signIn(email, password).subscribe({
        next: () => {
          patchState(store, { isLoading: false });
          router.navigate(['/dashboard']);
        },
        error: (err) => {
          patchState(store, {
            isLoading: false,
            error: err.message || 'Login failed'
          });
        }
      });
    },
    reset() {
      patchState(store, initialState);
    }
  }))
);
