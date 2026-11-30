import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, NgIf, RouterLink],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Tu próxima historia comienza aquí</p>
        <h1>Encuentra el vehículo que<br><span>te lleva más lejos.</span></h1>
        <p class="hero-description">Administra nuestro inventario y registra ventas desde un solo lugar.</p>
        <div class="hero-actions">
          <a class="button button-primary" routerLink="/vehiculos">Explorar vehículos</a>
          <button *ngIf="!(auth.isAuthenticated$ | async)" class="button button-outline" (click)="auth.login()">
            Ingresar con Cognito
          </button>
          <a *ngIf="auth.isAuthenticated$ | async" class="button button-outline" routerLink="/perfil">Mi perfil</a>
        </div>
        <p *ngIf="sessionExpired" class="alert alert-warning">Tu sesión expiró. Inicia sesión para continuar.</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="sun"></div>
        <div class="road"></div>
        <div class="car">
          <div class="car-window"></div>
          <div class="wheel wheel-left"></div>
          <div class="wheel wheel-right"></div>
        </div>
        <span class="hero-tag">Mueve tus planes</span>
      </div>
    </section>
    <section class="feature-grid">
      <article class="feature-card"><span class="feature-icon">01</span><h2>Inventario</h2><p>Consulta vehículos disponibles y sus detalles en tiempo real.</p></article>
      <article class="feature-card"><span class="feature-icon">02</span><h2>Ventas</h2><p>Registra operaciones y mantén la información de tus clientes organizada.</p></article>
      <article class="feature-card"><span class="feature-icon">03</span><h2>Acceso seguro</h2><p>Autenticación centralizada con AWS Cognito y permisos por rol.</p></article>
    </section>
  `
})
export class HomeComponent {
  protected readonly auth = inject(AuthService);
  protected readonly sessionExpired = inject(ActivatedRoute).snapshot.queryParamMap.has('reason');
}
