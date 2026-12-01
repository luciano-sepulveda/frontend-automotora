import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { map } from 'rxjs';
import { AUTH_RETURN_URL_STORAGE_KEY, AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);

  return auth.isAuthenticated$.pipe(
    map((authenticated) => {
      if (authenticated) {
        return true;
      }

      sessionStorage.setItem(AUTH_RETURN_URL_STORAGE_KEY, state.url);
      auth.login();
      return false;
    })
  );
};
