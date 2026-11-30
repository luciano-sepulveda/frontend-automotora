import { APP_INITIALIZER, ApplicationConfig } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { OidcSecurityService, provideAuth } from 'angular-auth-oidc-client';
import { Observable, take } from 'rxjs';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';
import { environment } from '../environments/environment';

function initializeAuth(oidc: OidcSecurityService): () => Observable<unknown> {
  return () => oidc.checkAuth().pipe(take(1));
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAuth({
      config: {
        authority: `https://cognito-idp.us-east-1.amazonaws.com/${environment.cognito.poolId}`,
        clientId: environment.cognito.clientId,
        redirectUrl: window.location.origin,
        postLogoutRedirectUri: window.location.origin,
        scope: 'openid email profile',
        responseType: 'code',
        useRefreshToken: true,
        silentRenew: true,
        secureRoutes: [environment.apiUrl]
      }
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeAuth,
      deps: [OidcSecurityService],
      multi: true
    }
  ]
};
