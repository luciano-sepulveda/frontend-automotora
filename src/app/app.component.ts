import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';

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
        <a routerLink="/perfil" routerLinkActive="active">Perfil</a>
      </nav>
      <div class="session-actions">
        <ng-container *ngIf="auth.isAuthenticated$ | async; else guest">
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
}
