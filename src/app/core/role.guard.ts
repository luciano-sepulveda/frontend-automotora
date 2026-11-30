import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const configuredRoles: unknown = route.data['roles'];
  const roles = Array.isArray(configuredRoles)
    ? configuredRoles.filter((role): role is string => typeof role === 'string')
    : [];

  return auth.hasAnyRole(roles).pipe(
    map((authorized) => roles.length && !authorized ? router.createUrlTree(['/forbidden']) : true)
  );
};
