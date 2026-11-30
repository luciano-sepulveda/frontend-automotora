import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

function isApiRequest(url: string): boolean {
  const requestUrl = new URL(url, window.location.origin);
  const apiUrl = new URL(environment.apiUrl, window.location.origin);
  const apiPath = apiUrl.pathname.replace(/\/$/, '');
  return requestUrl.origin === apiUrl.origin &&
    (requestUrl.pathname === apiPath || requestUrl.pathname.startsWith(`${apiPath}/`));
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiRequest(request.url)) {
    return next(request);
  }

  const oidc = inject(OidcSecurityService);
  const router = inject(Router);
  return oidc.getAccessToken().pipe(
    switchMap((token) => {
      const authorizedRequest = token
        ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : request;

      return next(authorizedRequest).pipe(
        catchError((error: unknown) => {
          if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
            return throwError(() => error);
          }

          return oidc.forceRefreshSession().pipe(
            switchMap((result) => {
              if (!result.isAuthenticated) {
                void router.navigate(['/login'], { queryParams: { reason: 'session-expired' } });
                return throwError(() => error);
              }

              return oidc.getAccessToken().pipe(
                switchMap((renewedToken) => {
                  if (!renewedToken || renewedToken === token) {
                    void router.navigate(['/login'], { queryParams: { reason: 'session-expired' } });
                    return throwError(() => error);
                  }
                  return next(request.clone({ setHeaders: { Authorization: `Bearer ${renewedToken}` } }));
                })
              );
            }),
            catchError((refreshError: unknown) => {
              void router.navigate(['/login'], { queryParams: { reason: 'session-expired' } });
              return throwError(() => refreshError);
            })
          );
        })
      );
    })
  );
};
