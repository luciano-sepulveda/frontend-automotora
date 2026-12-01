import { Injectable, inject } from '@angular/core';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { combineLatest, map, Observable, shareReplay } from 'rxjs';
import { environment } from '../../environments/environment';

export const AUTH_RETURN_URL_STORAGE_KEY = 'auth.returnUrl';

export interface UserProfile {
  email: string;
  roles: string[];
  scopes: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly oidc = inject(OidcSecurityService);
  readonly profile$: Observable<UserProfile> = combineLatest([
    this.oidc.getIdToken(),
    this.oidc.getAccessToken()
  ]).pipe(
    map(([idToken, accessToken]) => this.readProfile(idToken, accessToken)),
    shareReplay({ bufferSize: 1, refCount: true })
  );
  readonly isAuthenticated$ = this.oidc.isAuthenticated$.pipe(
    map((result) => result.isAuthenticated)
  );

  login(): void {
    this.oidc.authorize();
  }

  logout(): void {
    const redirectUri = window.location.origin;
    const logoutUrl = new URL(
      `https://${environment.cognito.domain}.auth.us-east-1.amazoncognito.com/logout`
    );
    logoutUrl.searchParams.set('client_id', environment.cognito.clientId);
    logoutUrl.searchParams.set('logout_uri', redirectUri);

    this.oidc.logoffLocal();
    window.location.assign(logoutUrl.toString());
  }

  hasAnyRole(roles: string[]): Observable<boolean> {
    return this.profile$.pipe(
      map((profile) => {
        const userRoles = profile.roles.map((role) => role.toLowerCase());
        return roles.some((role) => userRoles.includes(role.toLowerCase()));
      })
    );
  }

  private readProfile(idToken: string, accessToken: string): UserProfile {
    const identity = this.decodeToken(idToken);
    const access = this.decodeToken(accessToken);
    const groups = identity['cognito:groups'];
    const scope = access['scope'];

    return {
      email: typeof identity['email'] === 'string' ? identity['email'] : 'No disponible',
      roles: Array.isArray(groups) ? groups.filter((group): group is string => typeof group === 'string') : [],
      scopes: typeof scope === 'string' ? scope.split(/\s+/).filter(Boolean) : []
    };
  }

  private decodeToken(token: string): Record<string, unknown> {
    if (!token) {
      return {};
    }

    try {
      const payload = token.split('.')[1];
      if (!payload) {
        return {};
      }

      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
      const decoded: unknown = JSON.parse(new TextDecoder().decode(bytes));
      return typeof decoded === 'object' && decoded !== null
        ? decoded as Record<string, unknown>
        : {};
    } catch (error: unknown) {
      console.error('No se pudo decodificar un token OIDC', error);
      return {};
    }
  }
}
