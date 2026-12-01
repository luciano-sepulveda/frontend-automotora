import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, take } from 'rxjs';
import { AUTH_RETURN_URL_STORAGE_KEY, AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, NgIf, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/">Automotora<span>+</span></a>
      <nav aria-label="Navegación principal">
        <a routerLink="/vehiculos" routerLinkActive="active">Vehículos</a>
        <a routerLink="/ventas" routerLinkActive="active">Ventas</a>
        <a routerLink="/perfil" routerLinkActive="active">Mi perfil</a>
        <a *ngIf="isAdmin$ | async" routerLink="/admin/mensajeria" routerLinkActive="active">Mensajería</a>
      </nav>
      <div class="session-actions">
        <ng-container *ngIf="auth.isAuthenticated$ | async; else guest">
          <a class="session-email" routerLink="/perfil">{{ (auth.profile$ | async)?.email }}</a>
          <button class="button button-outline" type="button" (click)="auth.logout()">Cerrar sesión</button>
        </ng-container>
        <ng-template #guest>
          <button class="button button-primary" type="button" (click)="auth.login()">Ingresar</button>
        </ng-template>
      </div>
    </header>
    <main class="page-shell">
      <router-outlet></router-outlet>
    </main>
    <footer class="footer">Automotora · Gestión de vehículos y ventas</footer>
  `
})
export class AppComponent {
  protected readonly auth = inject(AuthService);
  protected readonly isAdmin$ = this.auth.hasAnyRole(['admin']);

  constructor() {
    const router = inject(Router);
    this.auth.isAuthenticated$.pipe(filter(Boolean), take(1)).subscribe(() => {
      const returnUrl = sessionStorage.getItem(AUTH_RETURN_URL_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_RETURN_URL_STORAGE_KEY);
      if (returnUrl?.startsWith('/') && !returnUrl.startsWith('//')) {
        void router.navigateByUrl(returnUrl);
      }
    });
  }
}
